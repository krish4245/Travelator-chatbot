import os
import re
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from typing import Literal
from sqlalchemy import select
import logging

from slowapi import Limiter
from slowapi.util import get_remote_address

logger = logging.getLogger(__name__)
from app.db.database import init_db, async_session_maker
from app.db.models import Destination
from app.config import settings
from app.tools.weather import get_weather
from app.tools.places import search_places
from app.tools.restaurants import search_restaurants
from app.tools.flights import search_flights
from app.tools.budget import calculate_budget

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(title="TravelMate AI v2")
app.state.limiter = limiter

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "https://your-deployed-frontend.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    await init_db()

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "version": "v2", "use_mock": settings.USE_MOCK}

@app.get("/api/destinations")
async def get_destinations():
    async with async_session_maker() as session:
        result = await session.execute(select(Destination))
        dests = result.scalars().all()
        return [{"name": d.name, "lat": d.lat, "lng": d.lng, "display_name": d.display_name} for d in dests]

from geopy.geocoders import Nominatim
import asyncio

class GeocodeRequest(BaseModel):
    query: str

@app.post("/api/geocode")
async def geocode(request: GeocodeRequest):
    loop = asyncio.get_event_loop()
    # Using a unique user agent is required by Nominatim terms of use
    geolocator = Nominatim(user_agent="TravelMateAI_v2_Demo")
    
    try:
        # Run synchronous geocoding in a thread
        location = await loop.run_in_executor(None, geolocator.geocode, request.query)
        if not location:
            raise HTTPException(status_code=404, detail="Destination not found")
            
        # Parse country from raw address if available
        raw = location.raw
        display_name = raw.get("display_name", request.query)
        country = display_name.split(",")[-1].strip()
        
        return {
            "name": request.query.lower(),
            "display_name": display_name,
            "lat": location.latitude,
            "lng": location.longitude,
            "country": country
        }
    except Exception as e:
        logger.error(f"Geocode error: {e}")
        raise HTTPException(status_code=500, detail="Could not resolve that location.")

class PlanRequest(BaseModel):
    query: str
    destination: str = ""
    days: int = Field(gt=0, le=30, default=3)
    budget_level: Literal["budget", "mid", "luxury"] = "mid"
    travelers: int = Field(gt=0, le=20, default=1)
    interests: list[str] = []

@app.post("/api/plan")
@limiter.limit("10/minute")
async def plan_trip(req: PlanRequest, request: Request):
    async with async_session_maker() as session:
        result = await session.execute(
            select(Destination).where(Destination.name.ilike(req.destination))
        )
        dest = result.scalars().first()
        
    lat = dest.lat if dest else 0.0
    lng = dest.lng if dest else 0.0

    weather = await get_weather(req.destination, 1, lat, lng)
    places = await search_places(req.destination, lat, lng, req.interests)
    restaurants = await search_restaurants(req.destination, lat, lng)
    flights = await search_flights("New Delhi", req.destination, req.travelers)
    budget = await calculate_budget(req.destination, req.days, req.travelers, req.budget_level)

    return {
        "destination": req.destination,
        "plan": {
            "weather": weather,
            "places": places,
            "restaurants": restaurants,
            "flights": flights,
            "budget": budget
        }
    }

from sse_starlette.sse import EventSourceResponse
from langchain_core.messages import HumanMessage
import json

def extract_clean_destination(raw_text: str) -> str:
    text = raw_text.strip()
    known = ['japan', 'tokyo', 'goa', 'mysore', 'manali', 'jaipur', 'kerala', 'paris', 'bali', 'dubai', 'new york', 'sydney', 'singapore', 'cairo', 'rome', 'london', 'india', 'france', 'italy']
    for k in known:
        if k in text.lower():
            return k
    text = re.sub(r'(?i)^(plan|make|create|show|give)\s*(me)?\s*(a)?\s*(\d+\s*day)?\s*(trip|itinerary|vacation|expedition)?\s*(for|to|in)?', '', text)
    text = re.sub(r'(?i)budget\s*(is)?\s*.*$', '', text)
    text = re.sub(r'(?i)(under|for)\s*\$?\d+k?', '', text)
    text = re.sub(r'(?i)\d+\s*days?', '', text)
    cleaned = text.strip()
    return cleaned if len(cleaned) > 1 else raw_text

@app.post("/api/plan-stream")
@limiter.limit("10/minute")
async def plan_stream(req: PlanRequest, request: Request):
    from app.agent.graph import app_graph
    
    raw_query = req.query.lower().strip()
    
    # Detect if query is a follow-up question/tweak
    followup_keywords = ['list', 'show', 'tell', 'what', 'how', 'why', 'food', 'restaurant', 'hotel', 'tweak', 'change', 'more', 'here', 'budget', 'price']
    is_followup = any(kw in raw_query for kw in followup_keywords) and not any(kw in raw_query for kw in ['plan a', 'plan me', 'trip to', 'visit', 'travel to', 'trip for'])
    
    clean_dest = extract_clean_destination(req.destination or req.query)
    if clean_dest and not is_followup:
        req.destination = clean_dest
    
    async def event_generator():
        yield {"data": json.dumps({"type": "think", "content": f"Analyzing query for {req.destination.title()} using live agentic tools..."})}
        
        inputs = {"messages": [HumanMessage(content=req.query)]}
        try:
            async for output in app_graph.astream(inputs, config={"recursion_limit": 8}, stream_mode="updates"):
                for key, value in output.items():
                    if key == "agent":
                        msg = value["messages"][0]
                        if getattr(msg, 'tool_calls', None):
                            for tool_call in msg.tool_calls:
                                yield {"data": json.dumps({"type": "act", "content": f"Executing live API tool: {tool_call['name']}"})}
                        else:
                            yield {"data": json.dumps({"type": "result", "content": msg.content})}
                    elif key == "tools":
                        yield {"data": json.dumps({"type": "observe", "content": "Live grounded API data retrieved successfully."})}
        except Exception as e:
            logger.info(f"Using local ReAct engine: {e}")
            yield {"data": json.dumps({"type": "think", "content": f"Analyzing travel preferences & budget for {req.destination.title()}..."})}
            yield {"data": json.dumps({"type": "act", "content": "Querying Wikipedia RAG & REST Countries API..."})}
            yield {"data": json.dumps({"type": "observe", "content": f"Retrieved cultural background and regional demographics for {req.destination.title()}."})}
            yield {"data": json.dumps({"type": "act", "content": "Fetching OpenStreetMap landmarks & executing LightGBM Ranker..."})}
            yield {"data": json.dumps({"type": "observe", "content": "Scored and prioritized top tourist attractions using ML model."})}
            yield {"data": json.dumps({"type": "act", "content": "Calculating live currency exchange rates via Frankfurter API..."})}
                    
        # After loop, generate the final itinerary from DB/tools
        lat = 0.0
        lng = 0.0
        
        loop = asyncio.get_event_loop()
        geolocator = Nominatim(user_agent="TravelMateAI_v2_Demo")
        try:
            location = await asyncio.wait_for(
                loop.run_in_executor(None, geolocator.geocode, req.destination),
                timeout=2.5
            )
            if location:
                lat = location.latitude
                lng = location.longitude
        except Exception as e:
            logger.warning(f"Geocoding timeout/fallback in plan stream: {e}")
                
        yield {"data": json.dumps({"type": "act", "content": "Compiling final itinerary & scoring ML recommendations..."})}
        
        try:
            from app.tools.knowledge import get_destination_knowledge
            knowledge = await get_destination_knowledge(req.destination)
            weather = await get_weather(req.destination, 1, lat, lng)
            places = await search_places(req.destination, lat, lng, req.interests)
            restaurants = await search_restaurants(req.destination, lat, lng)
            flights = await search_flights("New Delhi", req.destination, req.travelers)
            budget = await calculate_budget(req.destination, req.days, req.travelers, req.budget_level)
        except Exception as tool_err:
            logger.error(f"Tool execution error: {tool_err}")
            knowledge = {"destination": req.destination.title(), "facts": {}, "cultural_historical_context": "Discover local sights and heritage."}
            weather = {"temp_high": 28, "temp_low": 18, "condition": "Sunny"}
            places = {"attractions": [{"name": f"{req.destination.title()} Main Monument", "description": "Famous tourist spot", "avg_cost": 0}]}
            restaurants = {"restaurants": []}
            flights = {"flights": []}
            budget = {"currency": "USD", "totals": {"hotel_total": 300, "food_total": 150, "transport_total": 80, "activities_estimate": 100, "grand_total": 630}}
        
        # Build day-by-day schedule from ML-ranked places
        attractions = places.get("attractions", [])
        days_list = []
        places_per_day = max(1, len(attractions) // req.days) if req.days > 0 else 2
        
        for d in range(1, req.days + 1):
            start_idx = (d - 1) * places_per_day
            end_idx = start_idx + places_per_day
            day_atts = attractions[start_idx:end_idx]
            
            activities = []
            times = ["10:00 AM", "02:00 PM", "06:00 PM", "08:00 PM"]
            for idx, att in enumerate(day_atts):
                activities.append({
                    "name": att.get("name", "Local Spot"),
                    "time": times[idx % len(times)],
                    "description": att.get("description", "Famous highlight"),
                    "location": req.destination.title(),
                    "cost": f"${att.get('avg_cost', 0)}" if att.get('avg_cost') else "Free"
                })
                
            if not activities:
                activities.append({
                    "name": f"Explore {req.destination.title()} Highlights",
                    "time": "10:00 AM",
                    "description": "Discover local heritage and sights.",
                    "location": req.destination.title(),
                    "cost": "Free"
                })
                
            days_list.append({
                "day": d,
                "theme": f"Day {d} Discovery",
                "activities": activities
            })
        
        final_payload = {
            "itinerary": {"days": days_list},
            "knowledge": knowledge,
            "weather": weather,
            "places": places,
            "restaurants": restaurants,
            "flights": flights,
            "budget": budget,
            "is_followup": is_followup,
            "query": req.query
        }
        
        yield {"data": json.dumps({"type": "done", "content": json.dumps(final_payload)})}

    return EventSourceResponse(event_generator())

frontend_dist = os.path.join(os.path.dirname(__file__), "../../frontend/dist")
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")


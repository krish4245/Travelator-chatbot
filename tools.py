"""
tools.py — Agent tool functions for TravelMate AI.

Each tool accepts typed parameters, looks up data from travel_data.py, and
returns a structured dict that the ReAct agent can feed back to the LLM as an
OBSERVE step.  A TOOLS_SCHEMA list describes every tool so the LLM knows what
is available and how to invoke it.
"""

from __future__ import annotations
import math
from travel_data import DESTINATIONS, MONTH_NAMES, find_similar_destinations, get_destination_names


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

def _resolve_destination(destination: str) -> tuple[str | None, dict | None, str | None]:
    """
    Resolve a user-provided destination string to a key in DESTINATIONS.

    Returns:
        (key, data_dict, error_message)
        On success error_message is None; on failure key and data_dict are None.
    """
    key = destination.strip().lower()
    if key in DESTINATIONS:
        return key, DESTINATIONS[key], None

    # Generate a rich generic dynamic destination
    generic_dest = {
        "display_name": destination.title(),
        "country": "International",
        "currency": "USD",
        "description": f"Explore the beautiful and historic city of {destination.title()}, a vibrant hub of culture and modern attractions.",
        "weather": { m: {"temp_high": 25, "temp_low": 15, "rainfall_mm": 20, "condition": "Pleasant", "best_time": True} for m in range(1, 13) },
        "attractions": [
            {"name": "City Center & Markets", "type": "Culture", "rating": 4.5, "description": "Dive into the bustling heart of the city. Walk through the main squares, shop for local souvenirs, and try street food. Best accessed by the central subway line.", "avg_cost": 5, "duration_hours": 3},
            {"name": "National Heritage Museum", "type": "Culture", "rating": 4.2, "description": "Learn about the rich history and heritage through guided interactive tours. Audio guides are highly recommended.", "avg_cost": 20, "duration_hours": 2},
            {"name": "Grand Botanical Gardens", "type": "Nature", "rating": 4.6, "description": "A beautiful lush green space perfect for relaxation and picnics. Take a leisurely stroll or rent a bicycle at the entrance.", "avg_cost": 10, "duration_hours": 2},
            {"name": "Old Town Historic District", "type": "Culture", "rating": 4.4, "description": "Walk through the oldest cobblestone streets of the city. Discover hidden cafes, street art, and stunning architecture. Walking tours start at 10 AM.", "avg_cost": 15, "duration_hours": 3},
            {"name": "Skyline Observation Deck", "type": "Adventure", "rating": 4.7, "description": "Get a breathtaking panoramic view of the skyline. Best visited during sunset for spectacular photos. Book fast-track tickets online.", "avg_cost": 30, "duration_hours": 1.5},
            {"name": "River Cruise Experience", "type": "Nature", "rating": 4.5, "description": "Enjoy a scenic boat ride along the main river. Dinner cruises are available in the evening.", "avg_cost": 40, "duration_hours": 2},
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 50,  "meal_avg": 15, "local_transport_per_day": 10},
            "mid":     {"hotel_per_night": 150, "meal_avg": 40, "local_transport_per_day": 30},
            "luxury":  {"hotel_per_night": 400, "meal_avg": 100, "local_transport_per_day": 80},
        },
        "flights": {
            "new york": {"price_range": {"min": 500, "max": 1200}, "duration_hours": 8.5, "airlines": ["Global Air", "Skyways"]},
            "london": {"price_range": {"min": 300, "max": 800}, "duration_hours": 5.0, "airlines": ["EuroJet", "Global Air"]},
            "dubai": {"price_range": {"min": 400, "max": 900}, "duration_hours": 6.5, "airlines": ["Desert Wings", "Skyways"]},
            "singapore": {"price_range": {"min": 600, "max": 1500}, "duration_hours": 10.0, "airlines": ["AsiaFly", "Global Air"]},
        },
        "tips": [
            f"Navigation: Download offline maps; public transit is the fastest way to navigate {destination.title()}.",
            "Booking: Pre-book your attraction tickets online to skip the long tourist queues.",
            "Logistics: Ride-sharing apps are widely available, but the metro connects all major sites efficiently.",
            "Currency: Carry some local cash for small vendors, though cards are widely accepted.",
        ]
    }
    return key, generic_dest, None


def _packing_tips(condition: str, temp_low: int) -> list[str]:
    """Generate packing suggestions based on weather conditions."""
    tips = []
    if condition == "Rainy":
        tips += ["Waterproof jacket or poncho", "Umbrella", "Quick-dry clothes"]
    if condition in ("Hot", "Sunny"):
        tips += ["Sunscreen SPF 50+", "Sunglasses", "Light cotton clothes", "Hat or cap"]
    if condition == "Cold" or temp_low < 5:
        tips += ["Warm jacket / down coat", "Thermals", "Gloves and woolen cap"]
    if condition == "Pleasant":
        tips += ["Light layers", "Comfortable walking shoes"]
    if temp_low >= 20:
        tips += ["Breathable fabrics", "Sandals / flip-flops"]
    # Always useful
    tips.append("Reusable water bottle")
    return tips


# ---------------------------------------------------------------------------
# TOOL 1 — Weather
# ---------------------------------------------------------------------------

def get_weather(destination: str, month: int) -> dict:
    """Get weather forecast for a destination in a specific month.

    Args:
        destination: Name of the destination (case-insensitive).
        month: Month number (1-12).

    Returns:
        Dict with temperature, conditions, rainfall, packing tips, and
        whether it is the best time to visit.
    """
    if not isinstance(month, int) or month < 1 or month > 12:
        return {"error": f"Invalid month '{month}'. Please provide a number between 1 and 12."}

    key, data, err = _resolve_destination(destination)
    if err:
        return {"error": err}

    w = data["weather"][month]
    return {
        "destination": data["display_name"],
        "month": MONTH_NAMES[month],
        "month_number": month,
        "temp_high": w["temp_high"],
        "temp_low": w["temp_low"],
        "condition": w["condition"],
        "rainfall_mm": w["rainfall_mm"],
        "is_best_time": w["best_time"],
        "packing_tips": _packing_tips(w["condition"], w["temp_low"]),
        "currency": data["currency"],
    }


# ---------------------------------------------------------------------------
# TOOL 2 — Attractions
# ---------------------------------------------------------------------------

def search_attractions(destination: str, interests: list | None = None, budget_level: str = "mid") -> dict:
    """Find top attractions and activities at a destination.

    Args:
        destination: Name of the destination (case-insensitive).
        interests: Optional list of interest types to filter by
                   (e.g. ["Beach", "Nature", "Adventure"]).
        budget_level: "budget", "mid", or "luxury" — used only for cost context.

    Returns:
        Dict with a list of matching attractions sorted by rating.
    """
    key, data, err = _resolve_destination(destination)
    if err:
        return {"error": err}

    attractions = data["attractions"]

    # Filter by interests if provided
    if interests:
        interest_set = {i.strip().lower() for i in interests}
        filtered = [a for a in attractions if a["type"].lower() in interest_set]
        # Fall back to all attractions if nothing matched
        if not filtered:
            filtered = attractions
    else:
        filtered = attractions

    # Sort by rating descending
    sorted_attrs = sorted(filtered, key=lambda a: a["rating"], reverse=True)

    return {
        "destination": data["display_name"],
        "total_found": len(sorted_attrs),
        "filter_applied": interests or "all",
        "currency": data["currency"],
        "attractions": [
            {
                "name": a["name"],
                "type": a["type"],
                "rating": a["rating"],
                "description": a["description"],
                "cost": a["avg_cost"],
                "duration_hours": a["duration_hours"],
            }
            for a in sorted_attrs
        ],
    }


# ---------------------------------------------------------------------------
# TOOL 3 — Budget Calculator
# ---------------------------------------------------------------------------

def calculate_budget(destination: str, days: int, travelers: int = 1, budget_level: str = "mid") -> dict:
    """Calculate a detailed budget breakdown for the trip.

    Args:
        destination: Name of the destination.
        days: Number of days for the trip (1-30).
        travelers: Number of travelers (default 1).
        budget_level: "budget", "mid", or "luxury".

    Returns:
        Dict with itemised cost breakdown, total, per-person total, and currency.
    """
    key, data, err = _resolve_destination(destination)
    if err:
        return {"error": err}

    if days < 1 or days > 30:
        return {"error": "Trip duration must be between 1 and 30 days."}
    if travelers < 1:
        return {"error": "Number of travelers must be at least 1."}

    level = budget_level.strip().lower()
    if level not in ("budget", "mid", "luxury"):
        level = "mid"

    costs = data["avg_costs"][level]

    # Accommodation — assume room sharing for ≤2 travelers, extra rooms otherwise
    rooms = math.ceil(travelers / 2)
    accommodation = costs["hotel_per_night"] * days * rooms

    # Food — per person per day, 3 meals
    food = costs["meal_avg"] * 3 * days * travelers

    # Local transport — per person per day
    transport = costs["local_transport_per_day"] * days * travelers

    # Activities — estimate: avg cost of top-5 attractions × travelers
    top_5 = sorted(data["attractions"], key=lambda a: a["rating"], reverse=True)[:5]
    activities = sum(a["avg_cost"] for a in top_5) * travelers

    # Miscellaneous buffer (10 %)
    subtotal = accommodation + food + transport + activities
    misc = round(subtotal * 0.10)
    total = subtotal + misc

    return {
        "destination": data["display_name"],
        "days": days,
        "travelers": travelers,
        "budget_level": level,
        "currency": data["currency"],
        "breakdown": {
            "accommodation": accommodation,
            "food": food,
            "local_transport": transport,
            "activities": activities,
            "miscellaneous": misc,
        },
        "total": total,
        "per_person": round(total / travelers),
        "tips": data["tips"][:3],
    }


# ---------------------------------------------------------------------------
# TOOL 4 — Flight Search
# ---------------------------------------------------------------------------

def search_flights(origin: str, destination: str, travelers: int = 1) -> dict:
    """Search for flight options between cities.

    Args:
        origin: Departure city (case-insensitive).
        destination: Destination name (case-insensitive).
        travelers: Number of travelers.

    Returns:
        Dict with available flight options, cheapest and fastest picks.
    """
    key, data, err = _resolve_destination(destination)
    if err:
        return {"error": err}

    origin_key = origin.strip().lower()
    flights = data.get("flights", {})

    if origin_key not in flights:
        available = ", ".join(flights.keys()) if flights else "none"
        return {
            "error": (
                f"No flight data from '{origin}' to {data['display_name']}. "
                f"Available origin cities: {available}"
            )
        }

    fl = flights[origin_key]
    options = []
    for airline in fl["airlines"]:
        # Simulate a spread of prices across airlines
        idx = fl["airlines"].index(airline)
        price_min = fl["price_range"]["min"]
        price_max = fl["price_range"]["max"]
        spread = (price_max - price_min) / max(len(fl["airlines"]) - 1, 1)
        price = round(price_min + spread * idx)
        flight_type = "Direct" if fl["duration_hours"] < 5 else "1 Stop"

        options.append({
            "airline": airline,
            "price_per_person": price,
            "total_price": price * travelers,
            "duration_hours": fl["duration_hours"],
            "type": flight_type,
        })

    cheapest = min(options, key=lambda o: o["price_per_person"])
    fastest = min(options, key=lambda o: o["duration_hours"])

    return {
        "origin": origin.title(),
        "destination": data["display_name"],
        "travelers": travelers,
        "currency": data["currency"],
        "options": options,
        "cheapest": cheapest,
        "fastest": fastest,
    }


# ---------------------------------------------------------------------------
# TOOL 5 — Itinerary Generator
# ---------------------------------------------------------------------------

_TIME_SLOTS = ["Morning (9 AM)", "Afternoon (1 PM)", "Evening (5 PM)"]
_ICONS = {
    "Beach": "🏖️", "Temple": "🛕", "Nature": "🌿", "Adventure": "🏔️",
    "Culture": "🏛️", "Food": "🍜", "Nightlife": "🎶",
}


def generate_itinerary_data(
    destination: str,
    days: int,
    interests: list | None = None,
    budget_level: str = "mid",
) -> dict:
    """Generate raw itinerary data with day-by-day activities.

    Distributes attractions across the requested number of days, assigning
    morning / afternoon / evening slots and adding contextual suggestions.

    Args:
        destination: Name of the destination.
        days: Number of days (1-14).
        interests: Optional interest filter list.
        budget_level: "budget", "mid", or "luxury".

    Returns:
        Dict with a day-by-day activity plan.
    """
    key, data, err = _resolve_destination(destination)
    if err:
        return {"error": err}

    if days < 1:
        days = 1
    if days > 14:
        days = 14

    # Gather attractions (filtered + sorted)
    attractions = list(data["attractions"])
    if interests:
        interest_set = {i.strip().lower() for i in interests}
        filtered = [a for a in attractions if a["type"].lower() in interest_set]
        if filtered:
            attractions = filtered

    attractions.sort(key=lambda a: a["rating"], reverse=True)

    # Build the day-by-day plan
    daily_plan = []
    attr_idx = 0
    total_attrs = len(attractions)

    for day_num in range(1, days + 1):
        activities = []
        day_title_parts = []

        for slot_idx, time_label in enumerate(_TIME_SLOTS):
            if attr_idx < total_attrs:
                a = attractions[attr_idx]
                attr_idx += 1
            else:
                # Cycle back through attractions or add free-time fillers
                a = attractions[attr_idx % total_attrs] if total_attrs else None
                attr_idx += 1

            if a:
                icon = _ICONS.get(a["type"], "📍")
                activities.append({
                    "time": time_label,
                    "activity": a["name"],
                    "description": a["description"],
                    "cost": a["avg_cost"],
                    "duration_hours": a["duration_hours"],
                    "icon": icon,
                })
                day_title_parts.append(a["type"])
            else:
                activities.append({
                    "time": time_label,
                    "activity": "Free Time / Explore Locally",
                    "description": "Wander the neighbourhood, try street food, and soak in the local vibe.",
                    "cost": 0,
                    "duration_hours": 2,
                    "icon": "🚶",
                })

        # Create a catchy day title
        unique_types = list(dict.fromkeys(day_title_parts))[:2]
        day_title = f"Day {day_num}: {' & '.join(unique_types)}" if unique_types else f"Day {day_num}: Exploration"

        daily_plan.append({
            "day": day_num,
            "title": day_title,
            "activities": activities,
        })

    return {
        "destination": data["display_name"],
        "days": days,
        "budget_level": budget_level,
        "currency": data["currency"],
        "daily_plan": daily_plan,
        "tips": data["tips"],
    }


# ---------------------------------------------------------------------------
# TOOLS_SCHEMA — machine-readable description for the LLM agent
# ---------------------------------------------------------------------------

TOOLS_SCHEMA = [
    {
        "name": "get_weather",
        "description": (
            "Get weather forecast for a destination in a specific month. "
            "Returns temperature range, conditions, rainfall, packing tips, "
            "and whether the month is the best time to visit."
        ),
        "parameters": {
            "destination": {
                "type": "string",
                "description": "Name of the travel destination (e.g. 'Goa', 'Paris', 'Tokyo').",
            },
            "month": {
                "type": "integer",
                "description": "Month number from 1 (January) to 12 (December).",
            },
        },
        "required": ["destination", "month"],
    },
    {
        "name": "search_attractions",
        "description": (
            "Search for top attractions and activities at a destination. "
            "Optionally filter by interest types and budget level."
        ),
        "parameters": {
            "destination": {
                "type": "string",
                "description": "Name of the travel destination.",
            },
            "interests": {
                "type": "array",
                "items": {"type": "string"},
                "description": (
                    "Optional list of interest categories to filter by. "
                    "Possible values: Beach, Temple, Nature, Adventure, Culture, Food, Nightlife."
                ),
            },
            "budget_level": {
                "type": "string",
                "enum": ["budget", "mid", "luxury"],
                "description": "Budget tier — defaults to 'mid'.",
            },
        },
        "required": ["destination"],
    },
    {
        "name": "calculate_budget",
        "description": (
            "Calculate a detailed budget breakdown for a trip including "
            "accommodation, food, transport, activities, and miscellaneous costs."
        ),
        "parameters": {
            "destination": {
                "type": "string",
                "description": "Name of the travel destination.",
            },
            "days": {
                "type": "integer",
                "description": "Number of days for the trip (1–30).",
            },
            "travelers": {
                "type": "integer",
                "description": "Number of travelers (default 1).",
            },
            "budget_level": {
                "type": "string",
                "enum": ["budget", "mid", "luxury"],
                "description": "Budget tier — defaults to 'mid'.",
            },
        },
        "required": ["destination", "days"],
    },
    {
        "name": "search_flights",
        "description": (
            "Search for available flight options from an origin city to a destination. "
            "Returns airlines, prices, duration, and highlights the cheapest and fastest options."
        ),
        "parameters": {
            "origin": {
                "type": "string",
                "description": "Departure / origin city (e.g. 'Delhi', 'Mumbai', 'London').",
            },
            "destination": {
                "type": "string",
                "description": "Name of the travel destination.",
            },
            "travelers": {
                "type": "integer",
                "description": "Number of travelers (default 1).",
            },
        },
        "required": ["origin", "destination"],
    },
    {
        "name": "generate_itinerary_data",
        "description": (
            "Generate a day-by-day travel itinerary with morning, afternoon, and "
            "evening activities for each day. Distributes attractions logically."
        ),
        "parameters": {
            "destination": {
                "type": "string",
                "description": "Name of the travel destination.",
            },
            "days": {
                "type": "integer",
                "description": "Number of days for the itinerary (1–14).",
            },
            "interests": {
                "type": "array",
                "items": {"type": "string"},
                "description": "Optional list of interest categories to prioritise.",
            },
            "budget_level": {
                "type": "string",
                "enum": ["budget", "mid", "luxury"],
                "description": "Budget tier — defaults to 'mid'.",
            },
        },
        "required": ["destination", "days"],
    },
]

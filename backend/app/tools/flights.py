import math
import asyncio
from geopy.geocoders import Nominatim

def calculate_distance(lat1, lon1, lat2, lon2):
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) * math.sin(dlat / 2) +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) * math.sin(dlon / 2))
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

async def search_flights(origin: str, destination: str, travelers: int = 1) -> dict:
    loop = asyncio.get_event_loop()
    geolocator = Nominatim(user_agent="TravelMateAI_Flights_v2")
    
    distance_km = 1500 # fallback
    try:
        # Geocode origin and destination
        loc_origin = await loop.run_in_executor(None, geolocator.geocode, origin)
        loc_dest = await loop.run_in_executor(None, geolocator.geocode, destination)
        
        if loc_origin and loc_dest:
            distance_km = calculate_distance(loc_origin.latitude, loc_origin.longitude, loc_dest.latitude, loc_dest.longitude)
    except Exception as e:
        print(f"Error calculating flight distance: {e}")
        
    price_usd = 100 + (distance_km * 0.05) * travelers
    duration_hrs = distance_km / 800

    flights = [
        {
            "airline": "Air India",
            "departure": "10:00 AM",
            "arrival": "12:30 PM",
            "duration": f"{duration_hrs:.1f} hours",
            "stops": 0,
            "price": price_usd,
            "aircraft": "A320",
            "source": "curated_demo_data"
        },
        {
            "airline": "IndiGo",
            "departure": "02:00 PM",
            "arrival": "04:45 PM",
            "duration": f"{duration_hrs+0.5:.1f} hours",
            "stops": 1,
            "price": price_usd * 0.8,
            "aircraft": "B737",
            "source": "curated_demo_data"
        }
    ]

    return {
        "origin": origin,
        "destination": destination,
        "travelers": travelers,
        "flights": flights
    }

import math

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
    distance_km = 1500 # rough default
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
            "aircraft": "A320"
        },
        {
            "airline": "IndiGo",
            "departure": "02:00 PM",
            "arrival": "04:45 PM",
            "duration": f"{duration_hrs+0.5:.1f} hours",
            "stops": 1,
            "price": price_usd * 0.8,
            "aircraft": "B737"
        }
    ]

    return {
        "origin": origin,
        "destination": destination,
        "travelers": travelers,
        "flights": flights
    }

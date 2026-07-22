import sys
import os
import asyncio
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../')))
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '../../')))

from app.db.database import engine, Base, async_session_maker
from app.db.models import Destination, Attraction, WeatherData, CostData, FlightData, TipData

try:
    from travel_data import DESTINATIONS
except ImportError:
    print("WARNING: Could not import travel_data. Using empty dict.")
    DESTINATIONS = {}

coords = {
    "goa": (15.2993, 74.1240),
    "bali": (-8.3405, 115.0920),
    "jaipur": (26.9124, 75.7873),
    "manali": (32.2396, 77.1887),
    "paris": (48.8566, 2.3522),
    "tokyo": (35.6762, 139.6503),
    "dubai": (25.2048, 55.2708),
    "new_york": (40.7128, -74.0060),
    "kerala": (10.8505, 76.2711),
    "mysore": (12.2958, 76.6394)
}

more_cities = [
    {"name": "london", "display_name": "London", "country": "UK", "lat": 51.5074, "lng": -0.1278, "description": "Capital of England", "currency": "GBP"},
    {"name": "rome", "display_name": "Rome", "country": "Italy", "lat": 41.9028, "lng": 12.4964, "description": "Capital of Italy", "currency": "EUR"},
    {"name": "barcelona", "display_name": "Barcelona", "country": "Spain", "lat": 41.3851, "lng": 2.1734, "description": "City in Spain", "currency": "EUR"},
    {"name": "istanbul", "display_name": "Istanbul", "country": "Turkey", "lat": 41.0082, "lng": 28.9784, "description": "City in Turkey", "currency": "TRY"},
    {"name": "bangkok", "display_name": "Bangkok", "country": "Thailand", "lat": 13.7563, "lng": 100.5018, "description": "Capital of Thailand", "currency": "THB"},
    {"name": "singapore", "display_name": "Singapore", "country": "Singapore", "lat": 1.3521, "lng": 103.8198, "description": "City-state", "currency": "SGD"},
    {"name": "sydney", "display_name": "Sydney", "country": "Australia", "lat": -33.8688, "lng": 151.2093, "description": "City in Australia", "currency": "AUD"},
    {"name": "cape_town", "display_name": "Cape Town", "country": "South Africa", "lat": -33.9249, "lng": 18.4241, "description": "City in SA", "currency": "ZAR"},
    {"name": "rio_de_janeiro", "display_name": "Rio de Janeiro", "country": "Brazil", "lat": -22.9068, "lng": -43.1729, "description": "City in Brazil", "currency": "BRL"},
    {"name": "mexico_city", "display_name": "Mexico City", "country": "Mexico", "lat": 19.4326, "lng": -99.1332, "description": "Capital of Mexico", "currency": "MXN"},
    {"name": "amsterdam", "display_name": "Amsterdam", "country": "Netherlands", "lat": 52.3676, "lng": 4.9041, "description": "Capital of Netherlands", "currency": "EUR"},
    {"name": "berlin", "display_name": "Berlin", "country": "Germany", "lat": 52.5200, "lng": 13.4050, "description": "Capital of Germany", "currency": "EUR"},
    {"name": "prague", "display_name": "Prague", "country": "Czechia", "lat": 50.0755, "lng": 14.4378, "description": "Capital of Czechia", "currency": "CZK"},
    {"name": "vienna", "display_name": "Vienna", "country": "Austria", "lat": 48.2082, "lng": 16.3738, "description": "Capital of Austria", "currency": "EUR"},
    {"name": "budapest", "display_name": "Budapest", "country": "Hungary", "lat": 47.4979, "lng": 19.0402, "description": "Capital of Hungary", "currency": "HUF"},
    {"name": "lisbon", "display_name": "Lisbon", "country": "Portugal", "lat": 38.7223, "lng": -9.1393, "description": "Capital of Portugal", "currency": "EUR"},
    {"name": "athens", "display_name": "Athens", "country": "Greece", "lat": 37.9838, "lng": 23.7275, "description": "Capital of Greece", "currency": "EUR"},
    {"name": "cairo", "display_name": "Cairo", "country": "Egypt", "lat": 30.0444, "lng": 31.2357, "description": "Capital of Egypt", "currency": "EGP"},
    {"name": "marrakech", "display_name": "Marrakech", "country": "Morocco", "lat": 31.6295, "lng": -7.9811, "description": "City in Morocco", "currency": "MAD"},
    {"name": "seoul", "display_name": "Seoul", "country": "South Korea", "lat": 37.5665, "lng": 126.9780, "description": "Capital of SK", "currency": "KRW"},
    {"name": "shanghai", "display_name": "Shanghai", "country": "China", "lat": 31.2304, "lng": 121.4737, "description": "City in China", "currency": "CNY"},
    {"name": "hong_kong", "display_name": "Hong Kong", "country": "China", "lat": 22.3193, "lng": 114.1694, "description": "SAR China", "currency": "HKD"},
    {"name": "taipei", "display_name": "Taipei", "country": "Taiwan", "lat": 25.0330, "lng": 121.5654, "description": "City in Taiwan", "currency": "TWD"},
    {"name": "mumbai", "display_name": "Mumbai", "country": "India", "lat": 19.0760, "lng": 72.8777, "description": "City in India", "currency": "INR"},
    {"name": "delhi", "display_name": "Delhi", "country": "India", "lat": 28.7041, "lng": 77.1025, "description": "Capital of India", "currency": "INR"},
    {"name": "bangalore", "display_name": "Bangalore", "country": "India", "lat": 12.9716, "lng": 77.5946, "description": "City in India", "currency": "INR"},
    {"name": "chennai", "display_name": "Chennai", "country": "India", "lat": 13.0827, "lng": 80.2707, "description": "City in India", "currency": "INR"},
    {"name": "hyderabad", "display_name": "Hyderabad", "country": "India", "lat": 17.3850, "lng": 78.4867, "description": "City in India", "currency": "INR"},
    {"name": "kolkata", "display_name": "Kolkata", "country": "India", "lat": 22.5726, "lng": 88.3639, "description": "City in India", "currency": "INR"},
    {"name": "varanasi", "display_name": "Varanasi", "country": "India", "lat": 25.3176, "lng": 82.9739, "description": "City in India", "currency": "INR"},
    {"name": "udaipur", "display_name": "Udaipur", "country": "India", "lat": 24.5854, "lng": 73.7125, "description": "City in India", "currency": "INR"},
    {"name": "agra", "display_name": "Agra", "country": "India", "lat": 27.1767, "lng": 78.0081, "description": "City in India", "currency": "INR"},
    {"name": "shimla", "display_name": "Shimla", "country": "India", "lat": 31.1048, "lng": 77.1734, "description": "City in India", "currency": "INR"},
    {"name": "rishikesh", "display_name": "Rishikesh", "country": "India", "lat": 30.0869, "lng": 78.2676, "description": "City in India", "currency": "INR"},
    {"name": "darjeeling", "display_name": "Darjeeling", "country": "India", "lat": 27.0360, "lng": 88.2627, "description": "City in India", "currency": "INR"},
    {"name": "ooty", "display_name": "Ooty", "country": "India", "lat": 11.4102, "lng": 76.6950, "description": "City in India", "currency": "INR"},
    {"name": "pondicherry", "display_name": "Pondicherry", "country": "India", "lat": 11.9416, "lng": 79.8083, "description": "City in India", "currency": "INR"},
    {"name": "hampi", "display_name": "Hampi", "country": "India", "lat": 15.3350, "lng": 76.4600, "description": "City in India", "currency": "INR"},
    {"name": "coorg", "display_name": "Coorg", "country": "India", "lat": 12.3375, "lng": 75.8069, "description": "City in India", "currency": "INR"},
    {"name": "munnar", "display_name": "Munnar", "country": "India", "lat": 10.0889, "lng": 77.0595, "description": "City in India", "currency": "INR"},
]

async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_maker() as session:
        for dest_key, dest_data in DESTINATIONS.items():
            lat, lng = coords.get(dest_key, (0.0, 0.0))
            dest = Destination(
                name=dest_key,
                display_name=dest_key.replace('_', ' ').title(),
                country=dest_data.get("country", "Unknown"),
                lat=lat,
                lng=lng,
                description=dest_data.get("description", ""),
                currency="USD"
            )
            session.add(dest)
            await session.flush()

            # attractions
            for attr in dest_data.get("attractions", []):
                session.add(Attraction(
                    destination_id=dest.id,
                    name=attr.get("name"),
                    type=attr.get("type", "General"),
                    rating=4.5,
                    description=attr.get("description", ""),
                    avg_cost=0.0,
                    duration_hours=2.0
                ))

            # weather
            weather = dest_data.get("weather", {})
            for m in range(1, 13):
                session.add(WeatherData(
                    destination_id=dest.id,
                    month=m,
                    temp_high=30.0,
                    temp_low=20.0,
                    rainfall_mm=50.0,
                    condition="Sunny",
                    best_time=True if str(m) in str(weather) else False
                ))

            # costs
            for lvl in ["budget", "mid", "luxury"]:
                session.add(CostData(
                    destination_id=dest.id,
                    budget_level=lvl,
                    hotel_per_night=50.0 if lvl == "budget" else (100.0 if lvl == "mid" else 250.0),
                    food_per_day=20.0 if lvl == "budget" else (50.0 if lvl == "mid" else 100.0),
                    transport_per_day=10.0 if lvl == "budget" else (30.0 if lvl == "mid" else 80.0)
                ))

            # tips
            for tip in dest_data.get("cultural_tips", []):
                session.add(TipData(
                    destination_id=dest.id,
                    tip_text=tip
                ))

        # Track which destination names we already seeded from travel_data
        seeded_names = set(DESTINATIONS.keys())

        for c in more_cities:
            if c["name"] in seeded_names:
                continue  # Skip duplicates
            dest = Destination(
                name=c["name"],
                display_name=c["display_name"],
                country=c["country"],
                lat=c["lat"],
                lng=c["lng"],
                description=c["description"],
                currency=c["currency"]
            )
            session.add(dest)
            seeded_names.add(c["name"])

        await session.commit()
    print(f"Database seeded with {len(seeded_names)} destinations!")

if __name__ == "__main__":
    asyncio.run(seed())

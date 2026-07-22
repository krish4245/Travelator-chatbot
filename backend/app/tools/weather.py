import httpx
from app.config import settings
from app.db.database import async_session_maker
from app.db.models import Destination, WeatherData
from sqlalchemy import select

async def get_weather(destination: str, month: int, lat: float = None, lng: float = None) -> dict:
    if settings.USE_MOCK or (lat is None or lng is None):
        async with async_session_maker() as session:
            result = await session.execute(
                select(WeatherData).join(Destination).where(
                    Destination.name == destination,
                    WeatherData.month == month
                )
            )
            wd = result.scalars().first()
            if wd:
                return {
                    "destination": destination,
                    "month": month,
                    "temp_high": wd.temp_high,
                    "temp_low": wd.temp_low,
                    "rainfall_mm": wd.rainfall_mm,
                    "condition": wd.condition,
                    "best_time": wd.best_time,
                    "packing_tips": ["Umbrella" if wd.rainfall_mm > 50 else "Sunglasses"]
                }
        return {
            "destination": destination,
            "month": month,
            "temp_high": 25.0,
            "temp_low": 15.0,
            "rainfall_mm": 10.0,
            "condition": "Sunny",
            "best_time": True,
            "packing_tips": ["Light clothing"]
        }
    
    # Not using mock
    async with httpx.AsyncClient() as client:
        url = "https://archive-api.open-meteo.com/v1/archive"
        # Dummy date range for previous year
        params = {
            "latitude": lat,
            "longitude": lng,
            "start_date": f"2023-{month:02d}-01",
            "end_date": f"2023-{month:02d}-28",
            "daily": ["temperature_2m_max", "temperature_2m_min", "precipitation_sum"]
        }
        res = await client.get(url, params=params)
        data = res.json()
        if "daily" in data:
            temp_high = sum(data["daily"]["temperature_2m_max"]) / len(data["daily"]["temperature_2m_max"])
            temp_low = sum(data["daily"]["temperature_2m_min"]) / len(data["daily"]["temperature_2m_min"])
            rainfall = sum(data["daily"]["precipitation_sum"])
            return {
                "destination": destination,
                "month": month,
                "temp_high": round(temp_high, 1),
                "temp_low": round(temp_low, 1),
                "rainfall_mm": round(rainfall, 1),
                "condition": "Rainy" if rainfall > 50 else "Clear",
                "best_time": True,
                "packing_tips": []
            }
        return {"error": "Weather data not found"}

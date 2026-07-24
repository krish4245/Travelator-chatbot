import httpx
import logging
from app.db.database import async_session_maker
from app.db.models import Destination, CostData

logger = logging.getLogger(__name__)

async def calculate_budget(destination: str, days: int, travelers: int = 1, budget_level: str = 'mid') -> dict:
    """Calculate detailed budget breakdown for the trip using real currency exchange rates."""
    try:
        # Base USD costs (heuristic based on budget level)
        base_costs = {
            "budget": {"hotel": 40, "food": 25, "transport": 10},
            "mid": {"hotel": 100, "food": 50, "transport": 30},
            "luxury": {"hotel": 300, "food": 150, "transport": 100}
        }
        level = base_costs.get(budget_level.lower(), base_costs["mid"])
        
        # Get live conversion rate via Frankfurter
        conversion_rate = 1.0
        currency = "USD"
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                # 1. Map to country and get currency code
                DEST_TO_COUNTRY = {"goa": "india", "manali": "india", "tokyo": "japan", "paris": "france", "dubai": "uae", "bali": "indonesia"}
                country = DEST_TO_COUNTRY.get(destination.lower(), destination)
                
                c_res = await client.get(f"https://restcountries.com/v3.1/name/{country}")
                if c_res.status_code == 200:
                    currencies = c_res.json()[0].get("currencies", {})
                    if currencies:
                        target_currency = list(currencies.keys())[0]
                        if target_currency != "USD":
                            # 2. Get exchange rate
                            f_res = await client.get(f"https://api.frankfurter.app/latest?from=USD&to={target_currency}")
                            if f_res.status_code == 200:
                                conversion_rate = f_res.json()["rates"].get(target_currency, 1.0)
                                currency = target_currency
        except Exception as e:
            logger.warning(f"Currency API error: {e}")

        # Calculate totals
        hotel_total = level["hotel"] * days * travelers * conversion_rate
        food_total = level["food"] * days * travelers * conversion_rate
        transport_total = level["transport"] * days * travelers * conversion_rate
        activities = (hotel_total + food_total) * 0.15 # 15% rule of thumb
        
        return {
            "destination": destination,
            "days": days,
            "travelers": travelers,
            "budget_level": budget_level,
            "currency": currency,
            "per_day": {
                "hotel": round(level["hotel"] * conversion_rate, 2),
                "food": round(level["food"] * conversion_rate, 2),
                "transport": round(level["transport"] * conversion_rate, 2)
            },
            "totals": {
                "hotel_total": round(hotel_total, 2),
                "food_total": round(food_total, 2),
                "transport_total": round(transport_total, 2),
                "activities_estimate": round(activities, 2),
                "grand_total": round(hotel_total + food_total + transport_total + activities, 2)
            }
        }
    except Exception as e:
        logger.error(f"Budget API error: {e}")
        return {"error": "Failed to calculate budget"}

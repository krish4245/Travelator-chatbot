import overpy
import asyncio
import logging

logger = logging.getLogger(__name__)

ZOMATO_MOCK_RESTAURANTS = {
    "paris": [
        {"name": "Le Jules Verne", "cuisine": "Haute French Cuisine", "rating": 4.9, "estimated_rating": "4.9/5", "price_for_two": "€240", "signature_dish": "Pressed Duck & Truffle Soufflé", "address": "Eiffel Tower 2nd Floor", "source": "curated_demo_data"},
        {"name": "L'As du Fallafel", "cuisine": "Middle Eastern & Street Food", "rating": 4.8, "estimated_rating": "4.8/5", "price_for_two": "€25", "signature_dish": "Special Falafel Pita", "address": "Le Marais district", "source": "curated_demo_data"},
        {"name": "Bouillon Chartier", "cuisine": "Traditional Bistro", "rating": 4.6, "estimated_rating": "4.6/5", "price_for_two": "€45", "signature_dish": "Escargots de Bourgogne & Confit de Canard", "address": "Grands Boulevards", "source": "curated_demo_data"}
    ],
    "libya": [
        {"name": "Al-Shorfa Seafood & Grill", "cuisine": "Mediterranean & Libyan", "rating": 4.7, "estimated_rating": "4.7/5", "price_for_two": "$35", "signature_dish": "Libyan Couscous with Lamb & Fresh Fish", "address": "Tripoli Corniche", "source": "curated_demo_data"},
        {"name": "Al-Bustan Restaurant", "cuisine": "Traditional North African", "rating": 4.6, "estimated_rating": "4.6/5", "price_for_two": "$25", "signature_dish": "Sharba Libiya (Spicy Lamb Soup)", "address": "Tripoli City Center", "source": "curated_demo_data"}
    ],
    "mysore": [
        {"name": "Hotel RRR", "cuisine": "Andhra & South Indian Biryani", "rating": 4.7, "estimated_rating": "4.7/5", "price_for_two": "₹450", "signature_dish": "Mutton Biryani on Banana Leaf", "address": "Gandhi Square", "source": "curated_demo_data"},
        {"name": "Original Vinayaka Mylari", "cuisine": "Authentic Mysore Breakfast", "rating": 4.8, "estimated_rating": "4.8/5", "price_for_two": "₹150", "signature_dish": "Butter Sagu Dosa & Filter Coffee", "address": "Nazarbad", "source": "curated_demo_data"},
        {"name": "The Gufa Restaurant", "cuisine": "North Indian & Mughlai", "rating": 4.5, "estimated_rating": "4.5/5", "price_for_two": "₹900", "signature_dish": "Cave Dining Paneer Tikka", "address": "PAIPA Hotel Road", "source": "curated_demo_data"}
    ],
    "tokyo": [
        {"name": "Sukiyabashi Jiro", "cuisine": "Authentic Edomae Sushi", "rating": 4.9, "estimated_rating": "4.9/5", "price_for_two": "¥40,000", "signature_dish": "Omakase Chef Special Sushi", "address": "Ginza Sublevel", "source": "curated_demo_data"},
        {"name": "Ichiran Ramen", "cuisine": "Tonkotsu Ramen", "rating": 4.8, "estimated_rating": "4.8/5", "price_for_two": "¥2,500", "signature_dish": "Solo Booth Rich Tonkotsu Ramen", "address": "Shibuya", "source": "curated_demo_data"}
    ]
}

async def search_restaurants(destination: str, lat: float = 0.0, lng: float = 0.0, cuisine: str = None, limit: int = 6) -> dict:
    dest_key = destination.lower().strip()
    
    # Check Zomato curated list first
    for key, items in ZOMATO_MOCK_RESTAURANTS.items():
        if key in dest_key or dest_key in key:
            return {"destination": destination, "restaurants": items}

    # Dynamic Zomato-style fallback generator
    restaurants = [
        {
            "name": f"The Royal {destination.title()} Bistro & Grill",
            "cuisine": "Authentic Local & International",
            "rating": 4.7,
            "estimated_rating": "4.7/5",
            "price_for_two": "$40",
            "signature_dish": f"{destination.title()} Special Delicacy",
            "address": f"Central Avenue, {destination.title()}",
            "source": "curated_demo_data"
        },
        {
            "name": f"Heritage {destination.title()} Garden Cafe",
            "cuisine": "Cafe & Desserts",
            "rating": 4.6,
            "estimated_rating": "4.6/5",
            "price_for_two": "$20",
            "signature_dish": "Artisanal Coffee & Local Pastries",
            "address": f"Old Town Square, {destination.title()}",
            "source": "curated_demo_data"
        }
    ]

    return {
        "destination": destination,
        "restaurants": restaurants
    }

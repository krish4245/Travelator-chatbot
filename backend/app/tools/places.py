import overpy
import asyncio
import logging

logger = logging.getLogger(__name__)

CURATED_ATTRACTIONS = {
    "japan": [
        {"name": "Senso-ji Temple & Asakusa", "type": "Culture", "rating": 4.9, "description": "Tokyo's oldest iconic Buddhist temple with Nakamise shopping street.", "avg_cost": 0.0, "duration_hours": 2.0},
        {"name": "Shibuya Crossing & Skytree", "type": "Landmark", "rating": 4.8, "description": "World's busiest pedestrian scramble and panoramic observation tower.", "avg_cost": 18.0, "duration_hours": 2.5},
        {"name": "Fushimi Inari Shrine (Kyoto)", "type": "Culture", "rating": 4.9, "description": "Famous path of thousands of vibrant vermilion torii gates.", "avg_cost": 0.0, "duration_hours": 3.0},
        {"name": "Tsukiji Outer Market", "type": "Food", "rating": 4.8, "description": "Bustling street food haven for fresh sushi, wagyu, and tamagoyaki.", "avg_cost": 25.0, "duration_hours": 2.0},
        {"name": "Akihabara Electric Town", "type": "Shopping", "rating": 4.7, "description": "World capital for gaming, electronics, anime, and pop culture.", "avg_cost": 0.0, "duration_hours": 3.0},
        {"name": "Arashiyama Bamboo Grove", "type": "Nature", "rating": 4.8, "description": "Towering green bamboo forest with tranquil walking paths.", "avg_cost": 0.0, "duration_hours": 2.0},
        {"name": "Mount Fuji 5th Station", "type": "Nature", "rating": 4.9, "description": "Breathtaking views of Japan's sacred peak and Lake Kawaguchiko.", "avg_cost": 30.0, "duration_hours": 5.0}
    ],
    "goa": [
        {"name": "Baga Beach & Water Sports", "type": "Beach", "rating": 4.7, "description": "Vibrant beach famous for parasailing, jet skis, and seaside shacks.", "avg_cost": 15.0, "duration_hours": 4.0},
        {"name": "Basilica of Bom Jesus", "type": "UNESCO Heritage", "rating": 4.8, "description": "16th-century Portuguese church holding the mortal remains of St. Francis Xavier.", "avg_cost": 0.0, "duration_hours": 1.5},
        {"name": "Dudhsagar Waterfalls", "type": "Nature", "rating": 4.9, "description": "Four-tiered milky white waterfall inside Bhagwan Mahavir Sanctuary.", "avg_cost": 20.0, "duration_hours": 5.0},
        {"name": "Fort Aguada & Lighthouse", "type": "Historic", "rating": 4.6, "description": "17th-century Portuguese fortress overlooking the Arabian Sea.", "avg_cost": 2.0, "duration_hours": 2.0},
        {"name": "Anjuna Flea Market & Sunset Shacks", "type": "Shopping", "rating": 4.5, "description": "Bustling beachfront market offering handicrafts, clothes, and live music.", "avg_cost": 10.0, "duration_hours": 3.0}
    ],
    "manali": [
        {"name": "Solang Valley Adventure Hub", "type": "Adventure", "rating": 4.8, "description": "Paragliding, zorbing, ropeway rides, and snow activities.", "avg_cost": 25.0, "duration_hours": 4.0},
        {"name": "Hadimba Devi Temple", "type": "Culture", "rating": 4.7, "description": "Unique wooden pagoda temple built in 1553 inside a cedar forest.", "avg_cost": 0.0, "duration_hours": 1.5},
        {"name": "Rohtang Pass Snow Point", "type": "Nature", "rating": 4.9, "description": "High mountain pass with stunning glacier views and skiing.", "avg_cost": 35.0, "duration_hours": 6.0},
        {"name": "Old Manali Cafes & Beas River", "type": "Food", "rating": 4.6, "description": "Charming riverside cafes serving wood-fired pizzas and trout.", "avg_cost": 12.0, "duration_hours": 3.0}
    ],
    "paris": [
        {"name": "Eiffel Tower", "type": "Landmark", "rating": 4.8, "description": "Iconic iron lattice tower on the Champ de Mars.", "avg_cost": 28.0, "duration_hours": 3.0},
        {"name": "Louvre Museum", "type": "Museum", "rating": 4.9, "description": "World's largest art museum housing the Mona Lisa.", "avg_cost": 22.0, "duration_hours": 4.0},
        {"name": "Notre-Dame Cathedral", "type": "Historic", "rating": 4.7, "description": "Masterpiece of French Gothic architecture.", "avg_cost": 0.0, "duration_hours": 1.5},
        {"name": "Arc de Triomphe", "type": "Monument", "rating": 4.6, "description": "Historic triumphal arch at the end of the Champs-Élysées.", "avg_cost": 16.0, "duration_hours": 1.5}
    ],
    "mysore": [
        {"name": "Mysore Palace", "type": "Palace", "rating": 4.9, "description": "Magnificent royal residence illuminated by 100,000 bulbs.", "avg_cost": 1.5, "duration_hours": 3.0},
        {"name": "Chamundi Hill & Temple", "type": "Culture", "rating": 4.7, "description": "Sacred hilltop shrine offering panoramic city views.", "avg_cost": 0.0, "duration_hours": 2.5},
        {"name": "Brindavan Gardens", "type": "Nature", "rating": 4.5, "description": "Terraced musical fountain gardens next to KRS Dam.", "avg_cost": 1.0, "duration_hours": 2.0}
    ],
    "tokyo": [
        {"name": "Senso-ji Temple", "type": "Culture", "rating": 4.8, "description": "Tokyo's oldest and most iconic Buddhist temple in Asakusa.", "avg_cost": 0.0, "duration_hours": 2.0},
        {"name": "Shibuya Crossing & Skytree", "type": "Landmark", "rating": 4.7, "description": "World's busiest pedestrian intersection and observation deck.", "avg_cost": 18.0, "duration_hours": 2.0},
        {"name": "Meiji Shrine", "type": "Culture", "rating": 4.8, "description": "Serene Shinto shrine surrounded by dense forest.", "avg_cost": 0.0, "duration_hours": 2.0},
        {"name": "Tsukiji Outer Market", "type": "Food", "rating": 4.7, "description": "Bustling street food haven for fresh sushi and wagyu.", "avg_cost": 25.0, "duration_hours": 2.0}
    ]
}

async def fetch_overpass(query: str):
    loop = asyncio.get_event_loop()
    api = overpy.Overpass()
    return await loop.run_in_executor(None, api.query, query)

async def search_places(destination: str, lat: float, lng: float, interests: list[str] = None) -> dict:
    """Find top attractions using OpenStreetMap Overpass API with rich curated fallbacks."""
    dest_key = destination.lower().strip()
    
    # Check curated dictionary first for instant high quality results
    for key, items in CURATED_ATTRACTIONS.items():
        if key in dest_key or dest_key in key:
            try:
                from app.ml.ranker import rank_attractions
                items = rank_attractions(items, interests)
            except Exception:
                pass
            return {"destination": destination, "total_found": len(items), "attractions": items}

    # Otherwise query Overpass
    attractions = []
    try:
        if lat != 0.0 and lng != 0.0:
            query = f"""
            [out:json][timeout:5];
            (
              node["tourism"="attraction"](around:15000,{lat},{lng});
              node["tourism"="museum"](around:15000,{lat},{lng});
              node["tourism"="viewpoint"](around:15000,{lat},{lng});
              node["historic"](around:15000,{lat},{lng});
              way["tourism"="attraction"](around:15000,{lat},{lng});
            );
            out center 15;
            """
            result = await fetch_overpass(query)
            
            for node in result.nodes:
                name = node.tags.get("name", "Unknown")
                if name == "Unknown" or len(name) < 3:
                    continue
                tourism = node.tags.get("tourism", node.tags.get("historic", "Attraction"))
                desc = node.tags.get("description", f"Famous {tourism} landmark in {destination.title()}")
                
                attractions.append({
                    "name": name,
                    "type": tourism.title(),
                    "rating": 4.5,
                    "description": desc,
                    "avg_cost": 10.0,
                    "duration_hours": 2.0
                })
                if len(attractions) >= 8:
                    break
    except Exception as e:
        logger.warning(f"Overpass search fallback for {destination}: {e}")

    # Fallback to smart generated places if Overpass empty
    if not attractions:
        attractions = [
            {"name": f"{destination.title()} City Center & Old Town", "type": "Culture", "rating": 4.7, "description": f"Explore historic streets, plaza, and architecture of {destination.title()}.", "avg_cost": 0.0, "duration_hours": 3.0},
            {"name": f"{destination.title()} National Museum", "type": "Museum", "rating": 4.6, "description": f"Cultural treasures and historical artifacts of {destination.title()}.", "avg_cost": 12.0, "duration_hours": 2.5},
            {"name": f"{destination.title()} Main Viewpoint & Promenade", "type": "Scenic", "rating": 4.8, "description": f"Panoramic views overlooking {destination.title()} skyline.", "avg_cost": 0.0, "duration_hours": 1.5},
            {"name": f"Local Artisans & Bazaars", "type": "Shopping", "rating": 4.5, "description": "Authentic local handicrafts, spices, and souvenirs.", "avg_cost": 15.0, "duration_hours": 2.0},
            {"name": f"{destination.title()} Culinary Street Food Tour", "type": "Food", "rating": 4.9, "description": f"Sample iconic local dishes and street food delis.", "avg_cost": 25.0, "duration_hours": 2.5}
        ]

    # Apply LightGBM ML Ranker
    try:
        from app.ml.ranker import rank_attractions
        attractions = rank_attractions(attractions, interests)
    except Exception as err:
        logger.warning(f"ML Ranking skipped: {err}")

    return {
        "destination": destination,
        "total_found": len(attractions),
        "attractions": attractions
    }

"""
travel_data.py — Curated travel database for TravelMate AI.

Contains rich, realistic data for 8 diverse destinations including weather,
attractions, costs, flights, and local tips. All data is structured as
Python dictionaries for fast in-memory lookups by the agent tools.
"""

# ---------------------------------------------------------------------------
# Master destination database keyed by lowercase destination name.
# ---------------------------------------------------------------------------

DESTINATIONS = {
    "mysore": {
        "display_name": "Mysore",
        "country": "India",
        "currency": "INR",
        "description": "Known as the cultural capital of Karnataka, Mysore is famous for its magnificent palaces, rich heritage, vibrant Dasara festival, and premium silk and sandalwood.",
        "weather": {
            1:  {"temp_high": 29, "temp_low": 16, "rainfall_mm": 2,   "condition": "Pleasant", "best_time": True},
            2:  {"temp_high": 31, "temp_low": 18, "rainfall_mm": 5,   "condition": "Pleasant", "best_time": True},
            3:  {"temp_high": 34, "temp_low": 20, "rainfall_mm": 12,  "condition": "Warm",     "best_time": False},
            4:  {"temp_high": 35, "temp_low": 22, "rainfall_mm": 60,  "condition": "Hot",      "best_time": False},
            5:  {"temp_high": 34, "temp_low": 21, "rainfall_mm": 130, "condition": "Warm",     "best_time": False},
            6:  {"temp_high": 29, "temp_low": 20, "rainfall_mm": 100, "condition": "Cloudy",   "best_time": False},
            7:  {"temp_high": 28, "temp_low": 20, "rainfall_mm": 120, "condition": "Rainy",    "best_time": False},
            8:  {"temp_high": 28, "temp_low": 20, "rainfall_mm": 90,  "condition": "Rainy",    "best_time": False},
            9:  {"temp_high": 29, "temp_low": 19, "rainfall_mm": 110, "condition": "Cloudy",   "best_time": False},
            10: {"temp_high": 29, "temp_low": 19, "rainfall_mm": 150, "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 28, "temp_low": 17, "rainfall_mm": 50,  "condition": "Pleasant", "best_time": True},
            12: {"temp_high": 28, "temp_low": 16, "rainfall_mm": 10,  "condition": "Pleasant", "best_time": True},
        },
        "attractions": [
            {
                "name": "Mysore Palace",
                "type": "Culture",
                "rating": 4.9,
                "description": "An incredibly magnificent royal palace, especially dazzling when illuminated at night.",
                "avg_cost": 200,
                "duration_hours": 3,
            },
            {
                "name": "Chamundi Hill & Temple",
                "type": "Temple",
                "rating": 4.6,
                "description": "A sacred hill offering panoramic views of the city and a beautiful ancient temple.",
                "avg_cost": 50,
                "duration_hours": 2,
            },
            {
                "name": "Brindavan Gardens",
                "type": "Nature",
                "rating": 4.4,
                "description": "Famous terraced gardens with musical fountains and a dam.",
                "avg_cost": 100,
                "duration_hours": 3,
            },
            {
                "name": "Mysore Zoo",
                "type": "Nature",
                "rating": 4.5,
                "description": "One of the oldest and best-maintained zoological gardens in India.",
                "avg_cost": 100,
                "duration_hours": 4,
            },
            {
                "name": "St. Philomena's Church",
                "type": "Culture",
                "rating": 4.5,
                "description": "A stunning Neo-Gothic style Catholic church.",
                "avg_cost": 0,
                "duration_hours": 1,
            },
            {
                "name": "Jaganmohan Palace Art Gallery",
                "type": "Culture",
                "rating": 4.4,
                "description": "A former royal palace housing a vast collection of artifacts and paintings.",
                "avg_cost": 100,
                "duration_hours": 2,
            }
        ],
        "avg_costs": {
            "budget": {"hotel": 1500, "food": 600, "transport": 300},
            "mid": {"hotel": 4000, "food": 1500, "transport": 800},
            "luxury": {"hotel": 12000, "food": 4000, "transport": 2000},
        },
        "flights": [
            {"airline": "IndiGo", "duration": "1h 15m", "stops": 0, "price_usd": 40},
            {"airline": "Air India", "duration": "1h 30m", "stops": 0, "price_usd": 55},
        ],
        "tips": [
            "Visit the Mysore Palace on a Sunday evening or public holiday when it is beautifully illuminated.",
            "Buy authentic Mysore Silk and Sandalwood products only from government-approved stores like KSIC and Cauvery Emporium.",
            "Try the famous Mysore Masala Dosa and Mysore Pak sweet at local legendary eateries.",
            "Using auto-rickshaws is easy, but insist on the meter or negotiate the fare beforehand."
        ],
    },
    # -----------------------------------------------------------------------
    # 1. GOA, INDIA — Beaches, Nightlife, Seafood
    # -----------------------------------------------------------------------
    "goa": {
        "display_name": "Goa",
        "country": "India",
        "currency": "INR",
        "description": (
            "India's smallest state packs sun-kissed beaches, vibrant nightlife, "
            "Portuguese-era churches, spice plantations, and some of the country's "
            "best seafood. Perfect for a laid-back tropical holiday."
        ),
        "weather": {
            1:  {"temp_high": 33, "temp_low": 20, "rainfall_mm": 1,   "condition": "Sunny",    "best_time": True},
            2:  {"temp_high": 33, "temp_low": 21, "rainfall_mm": 0,   "condition": "Sunny",    "best_time": True},
            3:  {"temp_high": 34, "temp_low": 23, "rainfall_mm": 1,   "condition": "Sunny",    "best_time": True},
            4:  {"temp_high": 34, "temp_low": 25, "rainfall_mm": 12,  "condition": "Hot",      "best_time": False},
            5:  {"temp_high": 34, "temp_low": 26, "rainfall_mm": 113, "condition": "Hot",      "best_time": False},
            6:  {"temp_high": 31, "temp_low": 25, "rainfall_mm": 868, "condition": "Rainy",    "best_time": False},
            7:  {"temp_high": 30, "temp_low": 24, "rainfall_mm": 994, "condition": "Rainy",    "best_time": False},
            8:  {"temp_high": 30, "temp_low": 24, "rainfall_mm": 512, "condition": "Rainy",    "best_time": False},
            9:  {"temp_high": 31, "temp_low": 24, "rainfall_mm": 276, "condition": "Rainy",    "best_time": False},
            10: {"temp_high": 33, "temp_low": 24, "rainfall_mm": 122, "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 34, "temp_low": 22, "rainfall_mm": 30,  "condition": "Pleasant", "best_time": True},
            12: {"temp_high": 33, "temp_low": 21, "rainfall_mm": 6,   "condition": "Sunny",    "best_time": True},
        },
        "attractions": [
            {
                "name": "Baga Beach",
                "type": "Beach",
                "rating": 4.5,
                "description": "Lively beach famous for water sports, shacks, and nightlife strip.",
                "avg_cost": 500,
                "duration_hours": 4,
            },
            {
                "name": "Basilica of Bom Jesus",
                "type": "Culture",
                "rating": 4.7,
                "description": "UNESCO World Heritage church housing the remains of St. Francis Xavier.",
                "avg_cost": 0,
                "duration_hours": 1.5,
            },
            {
                "name": "Dudhsagar Falls",
                "type": "Nature",
                "rating": 4.6,
                "description": "Spectacular four-tiered waterfall on the Goa-Karnataka border.",
                "avg_cost": 1500,
                "duration_hours": 6,
            },
            {
                "name": "Anjuna Flea Market",
                "type": "Culture",
                "rating": 4.2,
                "description": "Iconic Wednesday market selling handicrafts, clothes, and souvenirs.",
                "avg_cost": 300,
                "duration_hours": 3,
            },
            {
                "name": "Club Cubana",
                "type": "Nightlife",
                "rating": 4.3,
                "description": "Hilltop open-air nightclub dubbed 'the nightclub in the sky'.",
                "avg_cost": 2000,
                "duration_hours": 4,
            },
            {
                "name": "Palolem Beach",
                "type": "Beach",
                "rating": 4.6,
                "description": "Crescent-shaped beach in South Goa with calm waters and kayaking.",
                "avg_cost": 400,
                "duration_hours": 5,
            },
            {
                "name": "Spice Plantation Tour",
                "type": "Nature",
                "rating": 4.4,
                "description": "Guided walk through tropical spice gardens with a traditional lunch.",
                "avg_cost": 800,
                "duration_hours": 3,
            },
            {
                "name": "Fort Aguada",
                "type": "Culture",
                "rating": 4.3,
                "description": "17th-century Portuguese fort with panoramic views of the Arabian Sea.",
                "avg_cost": 100,
                "duration_hours": 2,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 800,   "meal_avg": 200,  "local_transport_per_day": 300},
            "mid":     {"hotel_per_night": 3000,  "meal_avg": 600,  "local_transport_per_day": 600},
            "luxury":  {"hotel_per_night": 10000, "meal_avg": 2000, "local_transport_per_day": 1500},
        },
        "flights": {
            "delhi":    {"airlines": ["IndiGo", "Air India", "SpiceJet"], "price_range": {"min": 3500, "max": 8000},  "duration_hours": 2.5},
            "mumbai":   {"airlines": ["IndiGo", "Vistara", "Go First"],  "price_range": {"min": 2000, "max": 5500},  "duration_hours": 1.2},
            "bangalore": {"airlines": ["IndiGo", "Air India"],           "price_range": {"min": 2800, "max": 7000},  "duration_hours": 1.5},
            "hyderabad": {"airlines": ["IndiGo", "SpiceJet"],            "price_range": {"min": 3000, "max": 7500},  "duration_hours": 1.8},
            "kolkata":   {"airlines": ["IndiGo", "Air India"],           "price_range": {"min": 4500, "max": 10000}, "duration_hours": 3.0},
        },
        "tips": [
            "Rent a scooter (₹300-500/day) — it's the best way to explore Goa.",
            "Visit North Goa for nightlife and South Goa for tranquility.",
            "Try the local Goan fish curry rice at a beach shack — skip the fancy restaurants.",
            "Carry cash; many small vendors don't accept cards.",
            "Avoid the monsoon months (June-September) unless you love the rain.",
            "Haggle at flea markets — prices are usually marked up 2-3×.",
        ],
    },

    # -----------------------------------------------------------------------
    # 2. MANALI, INDIA — Mountains, Adventure, Snow
    # -----------------------------------------------------------------------
    "manali": {
        "display_name": "Manali",
        "country": "India",
        "currency": "INR",
        "description": (
            "A Himalayan resort town at 2,050 m in Himachal Pradesh. Manali is the "
            "gateway to Rohtang Pass and Solang Valley, offering snow sports in winter, "
            "trekking in summer, and stunning mountain scenery year-round."
        ),
        "weather": {
            1:  {"temp_high": 5,  "temp_low": -5,  "rainfall_mm": 65,  "condition": "Cold",     "best_time": False},
            2:  {"temp_high": 7,  "temp_low": -3,  "rainfall_mm": 80,  "condition": "Cold",     "best_time": False},
            3:  {"temp_high": 13, "temp_low": 2,   "rainfall_mm": 75,  "condition": "Cold",     "best_time": False},
            4:  {"temp_high": 19, "temp_low": 6,   "rainfall_mm": 45,  "condition": "Pleasant", "best_time": True},
            5:  {"temp_high": 24, "temp_low": 10,  "rainfall_mm": 55,  "condition": "Pleasant", "best_time": True},
            6:  {"temp_high": 27, "temp_low": 14,  "rainfall_mm": 60,  "condition": "Pleasant", "best_time": True},
            7:  {"temp_high": 25, "temp_low": 15,  "rainfall_mm": 220, "condition": "Rainy",    "best_time": False},
            8:  {"temp_high": 24, "temp_low": 15,  "rainfall_mm": 210, "condition": "Rainy",    "best_time": False},
            9:  {"temp_high": 23, "temp_low": 12,  "rainfall_mm": 100, "condition": "Pleasant", "best_time": True},
            10: {"temp_high": 19, "temp_low": 7,   "rainfall_mm": 30,  "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 13, "temp_low": 1,   "rainfall_mm": 15,  "condition": "Cold",     "best_time": False},
            12: {"temp_high": 7,  "temp_low": -3,  "rainfall_mm": 35,  "condition": "Cold",     "best_time": True},
        },
        "attractions": [
            {
                "name": "Rohtang Pass",
                "type": "Nature",
                "rating": 4.7,
                "description": "High-altitude mountain pass at 3,978 m with snow, glaciers, and stunning views.",
                "avg_cost": 1500,
                "duration_hours": 8,
            },
            {
                "name": "Solang Valley",
                "type": "Adventure",
                "rating": 4.6,
                "description": "Adventure hub offering paragliding, skiing, zorbing, and rope-way rides.",
                "avg_cost": 2000,
                "duration_hours": 5,
            },
            {
                "name": "Hadimba Temple",
                "type": "Temple",
                "rating": 4.5,
                "description": "Ancient cave temple in a cedar forest, dedicated to Hidimbi Devi.",
                "avg_cost": 0,
                "duration_hours": 1.5,
            },
            {
                "name": "Old Manali",
                "type": "Culture",
                "rating": 4.3,
                "description": "Charming village with cafés, bakeries, and a bohemian backpacker vibe.",
                "avg_cost": 500,
                "duration_hours": 3,
            },
            {
                "name": "Jogini Waterfall Trek",
                "type": "Adventure",
                "rating": 4.4,
                "description": "Moderate 3 km trek through pine forests to a beautiful waterfall.",
                "avg_cost": 200,
                "duration_hours": 4,
            },
            {
                "name": "Beas River Rafting",
                "type": "Adventure",
                "rating": 4.5,
                "description": "White-water rafting on the Beas River with Class II-III rapids.",
                "avg_cost": 1200,
                "duration_hours": 2,
            },
            {
                "name": "Naggar Castle",
                "type": "Culture",
                "rating": 4.2,
                "description": "Medieval stone castle turned heritage hotel with Himalayan views.",
                "avg_cost": 100,
                "duration_hours": 2,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 600,   "meal_avg": 150,  "local_transport_per_day": 200},
            "mid":     {"hotel_per_night": 2500,  "meal_avg": 500,  "local_transport_per_day": 500},
            "luxury":  {"hotel_per_night": 8000,  "meal_avg": 1500, "local_transport_per_day": 1200},
        },
        "flights": {
            "delhi":    {"airlines": ["IndiGo", "Air India", "SpiceJet"], "price_range": {"min": 3000, "max": 7500},  "duration_hours": 1.5},
            "mumbai":   {"airlines": ["IndiGo", "Vistara"],              "price_range": {"min": 4500, "max": 11000}, "duration_hours": 2.8},
            "bangalore": {"airlines": ["IndiGo", "Air India"],           "price_range": {"min": 5000, "max": 12000}, "duration_hours": 3.2},
            "chandigarh": {"airlines": ["Air India", "SpiceJet"],        "price_range": {"min": 2500, "max": 6000},  "duration_hours": 0.8},
        },
        "tips": [
            "Book Rohtang Pass permits online in advance — they sell out fast.",
            "Carry layers; temperature drops sharply after sunset.",
            "The best time for snow activities is December-February.",
            "For trekking, hire a local guide — trails aren't always marked.",
            "Try Siddu (steamed wheat bread) and Trout fish — local specialties.",
            "Avoid driving on the Manali-Leh highway during monsoon (July-Aug).",
        ],
    },

    # -----------------------------------------------------------------------
    # 3. JAIPUR, INDIA — Culture, Heritage, Royalty
    # -----------------------------------------------------------------------
    "jaipur": {
        "display_name": "Jaipur",
        "country": "India",
        "currency": "INR",
        "description": (
            "The 'Pink City' of Rajasthan is a living museum of Rajput grandeur — "
            "majestic forts, ornate palaces, vibrant bazaars, and rich culinary "
            "traditions. A UNESCO World Heritage City and gateway to the Golden Triangle."
        ),
        "weather": {
            1:  {"temp_high": 22, "temp_low": 8,  "rainfall_mm": 7,   "condition": "Cold",     "best_time": True},
            2:  {"temp_high": 25, "temp_low": 11, "rainfall_mm": 8,   "condition": "Pleasant", "best_time": True},
            3:  {"temp_high": 31, "temp_low": 16, "rainfall_mm": 5,   "condition": "Pleasant", "best_time": True},
            4:  {"temp_high": 37, "temp_low": 22, "rainfall_mm": 4,   "condition": "Hot",      "best_time": False},
            5:  {"temp_high": 42, "temp_low": 27, "rainfall_mm": 14,  "condition": "Hot",      "best_time": False},
            6:  {"temp_high": 40, "temp_low": 28, "rainfall_mm": 54,  "condition": "Hot",      "best_time": False},
            7:  {"temp_high": 35, "temp_low": 26, "rainfall_mm": 193, "condition": "Rainy",    "best_time": False},
            8:  {"temp_high": 33, "temp_low": 25, "rainfall_mm": 210, "condition": "Rainy",    "best_time": False},
            9:  {"temp_high": 34, "temp_low": 24, "rainfall_mm": 83,  "condition": "Pleasant", "best_time": False},
            10: {"temp_high": 34, "temp_low": 20, "rainfall_mm": 13,  "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 29, "temp_low": 14, "rainfall_mm": 3,   "condition": "Pleasant", "best_time": True},
            12: {"temp_high": 24, "temp_low": 9,  "rainfall_mm": 4,   "condition": "Pleasant", "best_time": True},
        },
        "attractions": [
            {
                "name": "Amber Fort",
                "type": "Culture",
                "rating": 4.8,
                "description": "Majestic hilltop fort with Sheesh Mahal (mirror palace) and elephant rides.",
                "avg_cost": 500,
                "duration_hours": 3,
            },
            {
                "name": "Hawa Mahal",
                "type": "Culture",
                "rating": 4.6,
                "description": "Iconic 'Palace of Winds' with 953 latticed windows on a pink sandstone façade.",
                "avg_cost": 200,
                "duration_hours": 1,
            },
            {
                "name": "City Palace",
                "type": "Culture",
                "rating": 4.7,
                "description": "Sprawling palace complex blending Rajput and Mughal architecture, still partly royal residence.",
                "avg_cost": 700,
                "duration_hours": 2.5,
            },
            {
                "name": "Jantar Mantar",
                "type": "Culture",
                "rating": 4.4,
                "description": "UNESCO-listed astronomical observation site with the world's largest stone sundial.",
                "avg_cost": 200,
                "duration_hours": 1.5,
            },
            {
                "name": "Nahargarh Fort",
                "type": "Culture",
                "rating": 4.5,
                "description": "Fort on Aravalli hills with panoramic sunset views over the city.",
                "avg_cost": 200,
                "duration_hours": 2,
            },
            {
                "name": "Johari Bazaar",
                "type": "Culture",
                "rating": 4.3,
                "description": "Historic market street famous for Rajasthani jewelry, textiles, and street food.",
                "avg_cost": 500,
                "duration_hours": 2,
            },
            {
                "name": "Chokhi Dhani",
                "type": "Food",
                "rating": 4.5,
                "description": "Ethnic village resort with traditional Rajasthani thali, folk dances, and puppet shows.",
                "avg_cost": 1200,
                "duration_hours": 4,
            },
            {
                "name": "Jal Mahal",
                "type": "Culture",
                "rating": 4.2,
                "description": "Stunning 'Water Palace' set in the middle of Man Sagar Lake.",
                "avg_cost": 0,
                "duration_hours": 1,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 700,   "meal_avg": 150,  "local_transport_per_day": 250},
            "mid":     {"hotel_per_night": 3000,  "meal_avg": 500,  "local_transport_per_day": 600},
            "luxury":  {"hotel_per_night": 12000, "meal_avg": 2000, "local_transport_per_day": 1500},
        },
        "flights": {
            "delhi":    {"airlines": ["IndiGo", "Vistara", "Air India"], "price_range": {"min": 2500, "max": 5500},  "duration_hours": 1.0},
            "mumbai":   {"airlines": ["IndiGo", "SpiceJet", "Vistara"], "price_range": {"min": 3000, "max": 7500},  "duration_hours": 2.0},
            "bangalore": {"airlines": ["IndiGo", "Air India"],          "price_range": {"min": 4000, "max": 9000},  "duration_hours": 2.5},
            "hyderabad": {"airlines": ["IndiGo", "SpiceJet"],           "price_range": {"min": 3500, "max": 8500},  "duration_hours": 2.2},
            "kolkata":   {"airlines": ["IndiGo", "Air India"],          "price_range": {"min": 4500, "max": 10000}, "duration_hours": 2.5},
        },
        "tips": [
            "Visit forts early morning to avoid crowds and heat.",
            "Composite tickets for Amber Fort + Jantar Mantar + Hawa Mahal save money.",
            "Don't miss the Laal Maas (spicy mutton curry) — Jaipur's signature dish.",
            "Hire a local guide at Amber Fort; stories bring it to life.",
            "Pink City markets close by 8 PM — plan shopping accordingly.",
            "Auto-rickshaw fares should be negotiated before you get in.",
        ],
    },

    # -----------------------------------------------------------------------
    # 4. KERALA, INDIA — Backwaters, Nature, Ayurveda
    # -----------------------------------------------------------------------
    "kerala": {
        "display_name": "Kerala",
        "country": "India",
        "currency": "INR",
        "description": (
            "God's Own Country — a lush strip along India's Malabar Coast known for "
            "palm-lined backwaters, misty tea plantations in Munnar, Ayurvedic spas, "
            "vibrant Kathakali dance, and one of the finest cuisines in the subcontinent."
        ),
        "weather": {
            1:  {"temp_high": 33, "temp_low": 22, "rainfall_mm": 8,   "condition": "Sunny",    "best_time": True},
            2:  {"temp_high": 34, "temp_low": 23, "rainfall_mm": 18,  "condition": "Sunny",    "best_time": True},
            3:  {"temp_high": 34, "temp_low": 24, "rainfall_mm": 38,  "condition": "Hot",      "best_time": True},
            4:  {"temp_high": 34, "temp_low": 25, "rainfall_mm": 120, "condition": "Hot",      "best_time": False},
            5:  {"temp_high": 32, "temp_low": 25, "rainfall_mm": 280, "condition": "Rainy",    "best_time": False},
            6:  {"temp_high": 30, "temp_low": 24, "rainfall_mm": 650, "condition": "Rainy",    "best_time": False},
            7:  {"temp_high": 29, "temp_low": 23, "rainfall_mm": 600, "condition": "Rainy",    "best_time": False},
            8:  {"temp_high": 29, "temp_low": 23, "rainfall_mm": 380, "condition": "Rainy",    "best_time": False},
            9:  {"temp_high": 30, "temp_low": 23, "rainfall_mm": 250, "condition": "Rainy",    "best_time": False},
            10: {"temp_high": 31, "temp_low": 23, "rainfall_mm": 290, "condition": "Rainy",    "best_time": False},
            11: {"temp_high": 32, "temp_low": 23, "rainfall_mm": 170, "condition": "Pleasant", "best_time": True},
            12: {"temp_high": 32, "temp_low": 22, "rainfall_mm": 35,  "condition": "Pleasant", "best_time": True},
        },
        "attractions": [
            {
                "name": "Alleppey Houseboat Cruise",
                "type": "Nature",
                "rating": 4.8,
                "description": "Overnight cruise through the palm-fringed Kerala backwaters on a traditional kettuvallam.",
                "avg_cost": 6000,
                "duration_hours": 22,
            },
            {
                "name": "Munnar Tea Gardens",
                "type": "Nature",
                "rating": 4.7,
                "description": "Rolling emerald tea estates at 1,600 m with cool climate and misty mornings.",
                "avg_cost": 500,
                "duration_hours": 5,
            },
            {
                "name": "Periyar Wildlife Sanctuary",
                "type": "Nature",
                "rating": 4.5,
                "description": "Tiger reserve with bamboo rafting, jungle treks, and elephant herds.",
                "avg_cost": 1500,
                "duration_hours": 6,
            },
            {
                "name": "Fort Kochi",
                "type": "Culture",
                "rating": 4.4,
                "description": "Colonial quarter with Chinese fishing nets, Dutch Palace, and the Jewish Synagogue.",
                "avg_cost": 300,
                "duration_hours": 4,
            },
            {
                "name": "Kathakali Performance",
                "type": "Culture",
                "rating": 4.6,
                "description": "Classical dance-drama with elaborate costumes, face paint, and expressive storytelling.",
                "avg_cost": 400,
                "duration_hours": 2,
            },
            {
                "name": "Varkala Cliff Beach",
                "type": "Beach",
                "rating": 4.5,
                "description": "Dramatic laterite cliffs overlooking the Arabian Sea with cafés and Ayurvedic centers.",
                "avg_cost": 300,
                "duration_hours": 4,
            },
            {
                "name": "Ayurvedic Spa Treatment",
                "type": "Nature",
                "rating": 4.6,
                "description": "Traditional Kerala Ayurvedic massage and Panchakarma detox therapy.",
                "avg_cost": 3000,
                "duration_hours": 3,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 700,   "meal_avg": 180,  "local_transport_per_day": 250},
            "mid":     {"hotel_per_night": 3500,  "meal_avg": 600,  "local_transport_per_day": 700},
            "luxury":  {"hotel_per_night": 12000, "meal_avg": 2000, "local_transport_per_day": 1800},
        },
        "flights": {
            "delhi":    {"airlines": ["IndiGo", "Air India", "Vistara"],  "price_range": {"min": 4000, "max": 9000},  "duration_hours": 3.0},
            "mumbai":   {"airlines": ["IndiGo", "Air India"],             "price_range": {"min": 3000, "max": 7500},  "duration_hours": 2.0},
            "bangalore": {"airlines": ["IndiGo", "SpiceJet", "Air India"], "price_range": {"min": 2000, "max": 5000}, "duration_hours": 1.2},
            "chennai":   {"airlines": ["IndiGo", "SpiceJet"],              "price_range": {"min": 2500, "max": 6000}, "duration_hours": 1.5},
            "hyderabad": {"airlines": ["IndiGo", "Air India"],             "price_range": {"min": 3000, "max": 7000}, "duration_hours": 2.0},
        },
        "tips": [
            "Book houseboats for weekdays — weekend prices are 2× higher.",
            "Carry mosquito repellent, especially near the backwaters.",
            "Try a Kerala Sadya (banana-leaf feast) at a local home or temple festival.",
            "Munnar is best Nov-March; carry woolens for chilly mornings.",
            "Uber/Ola work well in Kochi; elsewhere hire a driver for the day.",
            "Don't miss fresh toddy (palm wine) and appam with stew.",
        ],
    },

    # -----------------------------------------------------------------------
    # 5. PARIS, FRANCE — Romance, Art, Cuisine
    # -----------------------------------------------------------------------
    "paris": {
        "display_name": "Paris",
        "country": "France",
        "currency": "EUR",
        "description": (
            "The City of Light enchants with iconic landmarks, world-class museums, "
            "charming café culture, and haute cuisine. Walk along the Seine, gaze at "
            "the Eiffel Tower, and lose yourself in the Louvre."
        ),
        "weather": {
            1:  {"temp_high": 7,  "temp_low": 2,  "rainfall_mm": 50, "condition": "Cold",     "best_time": False},
            2:  {"temp_high": 8,  "temp_low": 2,  "rainfall_mm": 42, "condition": "Cold",     "best_time": False},
            3:  {"temp_high": 12, "temp_low": 4,  "rainfall_mm": 47, "condition": "Pleasant", "best_time": False},
            4:  {"temp_high": 16, "temp_low": 7,  "rainfall_mm": 50, "condition": "Pleasant", "best_time": True},
            5:  {"temp_high": 20, "temp_low": 10, "rainfall_mm": 60, "condition": "Pleasant", "best_time": True},
            6:  {"temp_high": 23, "temp_low": 14, "rainfall_mm": 55, "condition": "Pleasant", "best_time": True},
            7:  {"temp_high": 25, "temp_low": 16, "rainfall_mm": 58, "condition": "Sunny",    "best_time": True},
            8:  {"temp_high": 25, "temp_low": 16, "rainfall_mm": 48, "condition": "Sunny",    "best_time": True},
            9:  {"temp_high": 21, "temp_low": 12, "rainfall_mm": 50, "condition": "Pleasant", "best_time": True},
            10: {"temp_high": 16, "temp_low": 9,  "rainfall_mm": 55, "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 10, "temp_low": 5,  "rainfall_mm": 52, "condition": "Cold",     "best_time": False},
            12: {"temp_high": 7,  "temp_low": 3,  "rainfall_mm": 55, "condition": "Cold",     "best_time": False},
        },
        "attractions": [
            {
                "name": "Eiffel Tower",
                "type": "Culture",
                "rating": 4.8,
                "description": "The 330 m iron lattice icon; take the elevator to the summit for 360° views.",
                "avg_cost": 26,
                "duration_hours": 2.5,
            },
            {
                "name": "Louvre Museum",
                "type": "Culture",
                "rating": 4.9,
                "description": "World's largest art museum — home to the Mona Lisa, Venus de Milo, and 380,000 objects.",
                "avg_cost": 17,
                "duration_hours": 4,
            },
            {
                "name": "Montmartre & Sacré-Cœur",
                "type": "Culture",
                "rating": 4.6,
                "description": "Hilltop artists' quarter with the white-domed basilica and Place du Tertre painters.",
                "avg_cost": 0,
                "duration_hours": 3,
            },
            {
                "name": "Seine River Cruise",
                "type": "Nature",
                "rating": 4.5,
                "description": "Evening cruise past illuminated Notre-Dame, Musée d'Orsay, and bridges.",
                "avg_cost": 15,
                "duration_hours": 1.5,
            },
            {
                "name": "Versailles Palace",
                "type": "Culture",
                "rating": 4.7,
                "description": "Opulent royal palace with the Hall of Mirrors and 800 hectares of gardens.",
                "avg_cost": 21,
                "duration_hours": 5,
            },
            {
                "name": "Le Marais Food Tour",
                "type": "Food",
                "rating": 4.5,
                "description": "Walking tour through the historic quarter sampling crêpes, cheese, wine, and pastries.",
                "avg_cost": 90,
                "duration_hours": 3,
            },
            {
                "name": "Musée d'Orsay",
                "type": "Culture",
                "rating": 4.7,
                "description": "Impressionist masterpieces by Monet, Renoir, and Van Gogh in a former railway station.",
                "avg_cost": 16,
                "duration_hours": 3,
            },
            {
                "name": "Champs-Élysées & Arc de Triomphe",
                "type": "Culture",
                "rating": 4.4,
                "description": "Stroll the grand avenue and climb the arch for a vista radiating across 12 avenues.",
                "avg_cost": 13,
                "duration_hours": 2,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 80,  "meal_avg": 15, "local_transport_per_day": 12},
            "mid":     {"hotel_per_night": 180, "meal_avg": 40, "local_transport_per_day": 20},
            "luxury":  {"hotel_per_night": 500, "meal_avg": 120, "local_transport_per_day": 60},
        },
        "flights": {
            "delhi":    {"airlines": ["Air France", "Air India", "Vistara"],   "price_range": {"min": 35000, "max": 85000},  "duration_hours": 8.5},
            "mumbai":   {"airlines": ["Air France", "Air India"],              "price_range": {"min": 32000, "max": 80000},  "duration_hours": 9.0},
            "london":   {"airlines": ["Eurostar", "British Airways", "easyJet"], "price_range": {"min": 50,  "max": 250},    "duration_hours": 2.5},
            "new york": {"airlines": ["Air France", "Delta", "United"],        "price_range": {"min": 400,  "max": 1200},   "duration_hours": 8.0},
            "dubai":    {"airlines": ["Emirates", "Air France", "flydubai"],   "price_range": {"min": 250,  "max": 700},    "duration_hours": 7.0},
        },
        "tips": [
            "Buy a Paris Museum Pass (2/4/6 days) to skip queues and save money.",
            "The Métro is fast and cheap (€2.15/ride) — avoid taxis in rush hour.",
            "Book Eiffel Tower tickets online 60 days in advance to skip the line.",
            "Tipping is not required but rounding up is appreciated.",
            "Learn basic French phrases — locals respond much better.",
            "Sundays: many shops close, but museums are open and less crowded.",
        ],
    },

    # -----------------------------------------------------------------------
    # 6. BALI, INDONESIA — Tropical, Spiritual, Nature
    # -----------------------------------------------------------------------
    "bali": {
        "display_name": "Bali",
        "country": "Indonesia",
        "currency": "IDR",
        "description": (
            "The Island of the Gods blends emerald rice terraces, ancient Hindu temples, "
            "volcanic peaks, world-class surfing, and a thriving wellness and digital-nomad "
            "scene. Affordable luxury in a tropical paradise."
        ),
        "weather": {
            1:  {"temp_high": 30, "temp_low": 24, "rainfall_mm": 345, "condition": "Rainy",    "best_time": False},
            2:  {"temp_high": 30, "temp_low": 24, "rainfall_mm": 274, "condition": "Rainy",    "best_time": False},
            3:  {"temp_high": 31, "temp_low": 24, "rainfall_mm": 234, "condition": "Rainy",    "best_time": False},
            4:  {"temp_high": 31, "temp_low": 24, "rainfall_mm": 88,  "condition": "Pleasant", "best_time": True},
            5:  {"temp_high": 31, "temp_low": 24, "rainfall_mm": 93,  "condition": "Pleasant", "best_time": True},
            6:  {"temp_high": 30, "temp_low": 23, "rainfall_mm": 53,  "condition": "Pleasant", "best_time": True},
            7:  {"temp_high": 29, "temp_low": 23, "rainfall_mm": 55,  "condition": "Sunny",    "best_time": True},
            8:  {"temp_high": 30, "temp_low": 23, "rainfall_mm": 25,  "condition": "Sunny",    "best_time": True},
            9:  {"temp_high": 30, "temp_low": 23, "rainfall_mm": 47,  "condition": "Sunny",    "best_time": True},
            10: {"temp_high": 31, "temp_low": 24, "rainfall_mm": 63,  "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 31, "temp_low": 24, "rainfall_mm": 179, "condition": "Rainy",    "best_time": False},
            12: {"temp_high": 30, "temp_low": 24, "rainfall_mm": 276, "condition": "Rainy",    "best_time": False},
        },
        "attractions": [
            {
                "name": "Tegallalang Rice Terraces",
                "type": "Nature",
                "rating": 4.6,
                "description": "Iconic cascading rice paddies with a jungle swing and artisan shops.",
                "avg_cost": 50000,
                "duration_hours": 3,
            },
            {
                "name": "Uluwatu Temple",
                "type": "Temple",
                "rating": 4.7,
                "description": "Clifftop sea temple at sunset with a Kecak fire dance performance.",
                "avg_cost": 50000,
                "duration_hours": 3,
            },
            {
                "name": "Ubud Monkey Forest",
                "type": "Nature",
                "rating": 4.4,
                "description": "Sacred sanctuary with 700+ long-tailed macaques in a lush jungle setting.",
                "avg_cost": 80000,
                "duration_hours": 2,
            },
            {
                "name": "Mount Batur Sunrise Trek",
                "type": "Adventure",
                "rating": 4.7,
                "description": "Pre-dawn 2-hour hike up an active volcano for a spectacular sunrise and breakfast.",
                "avg_cost": 450000,
                "duration_hours": 6,
            },
            {
                "name": "Seminyak Beach Club",
                "type": "Nightlife",
                "rating": 4.3,
                "description": "Upscale beach clubs like Potato Head and Ku De Ta with sunset DJ sets.",
                "avg_cost": 500000,
                "duration_hours": 4,
            },
            {
                "name": "Tirta Empul Water Temple",
                "type": "Temple",
                "rating": 4.6,
                "description": "Holy spring water temple where locals and visitors do a purification ritual.",
                "avg_cost": 50000,
                "duration_hours": 2,
            },
            {
                "name": "Nusa Penida Day Trip",
                "type": "Nature",
                "rating": 4.8,
                "description": "Boat trip to the island for Kelingking Beach, Angel's Billabong, and manta snorkeling.",
                "avg_cost": 600000,
                "duration_hours": 10,
            },
            {
                "name": "Ubud Art & Craft Market",
                "type": "Culture",
                "rating": 4.3,
                "description": "Traditional market selling Balinese paintings, wood carvings, silk scarves, and batik.",
                "avg_cost": 100000,
                "duration_hours": 2,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 250000,  "meal_avg": 50000,  "local_transport_per_day": 100000},
            "mid":     {"hotel_per_night": 800000,  "meal_avg": 150000, "local_transport_per_day": 250000},
            "luxury":  {"hotel_per_night": 3000000, "meal_avg": 500000, "local_transport_per_day": 600000},
        },
        "flights": {
            "delhi":    {"airlines": ["IndiGo", "AirAsia", "Singapore Airlines"], "price_range": {"min": 15000, "max": 35000}, "duration_hours": 8.0},
            "mumbai":   {"airlines": ["AirAsia", "Garuda Indonesia"],              "price_range": {"min": 14000, "max": 32000}, "duration_hours": 7.5},
            "singapore": {"airlines": ["Singapore Airlines", "Scoot", "AirAsia"],  "price_range": {"min": 100,   "max": 350},   "duration_hours": 2.5},
            "sydney":    {"airlines": ["Jetstar", "Garuda Indonesia", "Qantas"],   "price_range": {"min": 250,   "max": 700},   "duration_hours": 6.5},
            "dubai":     {"airlines": ["Emirates", "AirAsia"],                     "price_range": {"min": 200,   "max": 550},   "duration_hours": 8.5},
        },
        "tips": [
            "Rent a scooter (IDR 70k/day) to explore — traffic can be chaotic, so drive carefully.",
            "Always carry small bills; many warungs (local eateries) don't give change.",
            "Dress respectfully at temples — sarongs are usually provided free at the entrance.",
            "Ubud is the cultural heart; Seminyak/Canggu are for beach clubs and digital nomads.",
            "Try Babi Guling (suckling pig) and Nasi Campur from a local warung.",
            "Negotiate hard with taxi drivers; use Grab for fair meter-rate rides.",
        ],
    },

    # -----------------------------------------------------------------------
    # 7. DUBAI, UAE — Luxury, Modern, Desert
    # -----------------------------------------------------------------------
    "dubai": {
        "display_name": "Dubai",
        "country": "UAE",
        "currency": "AED",
        "description": (
            "A futuristic desert metropolis of record-breaking skyscrapers, mega-malls, "
            "man-made islands, and dune adventures. Dubai seamlessly blends Arabian "
            "heritage with ultra-modern luxury and tax-free shopping."
        ),
        "weather": {
            1:  {"temp_high": 24, "temp_low": 14, "rainfall_mm": 11, "condition": "Pleasant", "best_time": True},
            2:  {"temp_high": 25, "temp_low": 15, "rainfall_mm": 36, "condition": "Pleasant", "best_time": True},
            3:  {"temp_high": 28, "temp_low": 17, "rainfall_mm": 23, "condition": "Pleasant", "best_time": True},
            4:  {"temp_high": 33, "temp_low": 21, "rainfall_mm": 8,  "condition": "Hot",      "best_time": False},
            5:  {"temp_high": 38, "temp_low": 25, "rainfall_mm": 1,  "condition": "Hot",      "best_time": False},
            6:  {"temp_high": 40, "temp_low": 28, "rainfall_mm": 0,  "condition": "Hot",      "best_time": False},
            7:  {"temp_high": 42, "temp_low": 30, "rainfall_mm": 0,  "condition": "Hot",      "best_time": False},
            8:  {"temp_high": 42, "temp_low": 31, "rainfall_mm": 0,  "condition": "Hot",      "best_time": False},
            9:  {"temp_high": 39, "temp_low": 27, "rainfall_mm": 0,  "condition": "Hot",      "best_time": False},
            10: {"temp_high": 35, "temp_low": 23, "rainfall_mm": 1,  "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 30, "temp_low": 19, "rainfall_mm": 3,  "condition": "Pleasant", "best_time": True},
            12: {"temp_high": 26, "temp_low": 15, "rainfall_mm": 14, "condition": "Pleasant", "best_time": True},
        },
        "attractions": [
            {
                "name": "Burj Khalifa At The Top",
                "type": "Culture",
                "rating": 4.8,
                "description": "Visit the observation deck of the world's tallest building (828 m) at sunset.",
                "avg_cost": 150,
                "duration_hours": 2,
            },
            {
                "name": "Desert Safari",
                "type": "Adventure",
                "rating": 4.7,
                "description": "Dune bashing, camel rides, henna painting, and BBQ dinner under the stars.",
                "avg_cost": 200,
                "duration_hours": 6,
            },
            {
                "name": "Dubai Mall & Aquarium",
                "type": "Culture",
                "rating": 4.5,
                "description": "World's largest mall with 1,300 shops, an ice rink, and 10-million-liter aquarium.",
                "avg_cost": 100,
                "duration_hours": 5,
            },
            {
                "name": "Palm Jumeirah & Atlantis",
                "type": "Beach",
                "rating": 4.6,
                "description": "The iconic palm-shaped island with Aquaventure waterpark and luxury resorts.",
                "avg_cost": 250,
                "duration_hours": 5,
            },
            {
                "name": "Dubai Creek & Gold Souk",
                "type": "Culture",
                "rating": 4.4,
                "description": "Traditional abra boat ride across the creek and a walk through the glittering gold market.",
                "avg_cost": 10,
                "duration_hours": 3,
            },
            {
                "name": "Museum of the Future",
                "type": "Culture",
                "rating": 4.7,
                "description": "Architectural marvel showcasing immersive exhibits on AI, space, and bioengineering.",
                "avg_cost": 145,
                "duration_hours": 3,
            },
            {
                "name": "Dubai Marina Dinner Cruise",
                "type": "Food",
                "rating": 4.4,
                "description": "Glass-walled dhow cruise with a lavish buffet and skyline views.",
                "avg_cost": 200,
                "duration_hours": 3,
            },
            {
                "name": "Ski Dubai",
                "type": "Adventure",
                "rating": 4.3,
                "description": "Indoor ski resort inside Mall of the Emirates — snow in the desert!",
                "avg_cost": 220,
                "duration_hours": 3,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 200, "meal_avg": 40,  "local_transport_per_day": 30},
            "mid":     {"hotel_per_night": 500, "meal_avg": 100, "local_transport_per_day": 60},
            "luxury":  {"hotel_per_night": 2000, "meal_avg": 350, "local_transport_per_day": 200},
        },
        "flights": {
            "delhi":    {"airlines": ["Emirates", "Air India", "IndiGo"],    "price_range": {"min": 12000, "max": 30000}, "duration_hours": 3.5},
            "mumbai":   {"airlines": ["Emirates", "Air India", "SpiceJet"],  "price_range": {"min": 10000, "max": 28000}, "duration_hours": 3.0},
            "london":   {"airlines": ["Emirates", "British Airways"],        "price_range": {"min": 200,   "max": 600},   "duration_hours": 7.0},
            "new york": {"airlines": ["Emirates", "Delta"],                  "price_range": {"min": 500,   "max": 1500},  "duration_hours": 14.0},
            "singapore": {"airlines": ["Emirates", "Singapore Airlines"],    "price_range": {"min": 200,   "max": 550},   "duration_hours": 7.0},
        },
        "tips": [
            "Visit during Dubai Shopping Festival (Jan-Feb) for massive discounts.",
            "The Nol card works on Metro, buses, and water buses — get a silver card.",
            "Friday brunch is a Dubai institution; book popular ones in advance.",
            "Dress modestly in malls and public areas (cover knees and shoulders).",
            "Alcohol is served only in licensed venues (hotels, restaurants).",
            "Desert safaris are best booked for the afternoon to catch sunset.",
        ],
    },

    # -----------------------------------------------------------------------
    # 8. TOKYO, JAPAN — Culture, Food, Technology
    # -----------------------------------------------------------------------
    "tokyo": {
        "display_name": "Tokyo",
        "country": "Japan",
        "currency": "JPY",
        "description": (
            "A dazzling collision of ultra-modern and deeply traditional — neon-lit "
            "Shibuya, serene Meiji Shrine, Michelin-starred ramen joints, robot "
            "restaurants, and cherry blossoms along the Sumida River."
        ),
        "weather": {
            1:  {"temp_high": 10, "temp_low": 1,  "rainfall_mm": 52,  "condition": "Cold",     "best_time": False},
            2:  {"temp_high": 10, "temp_low": 2,  "rainfall_mm": 56,  "condition": "Cold",     "best_time": False},
            3:  {"temp_high": 14, "temp_low": 5,  "rainfall_mm": 117, "condition": "Pleasant", "best_time": True},
            4:  {"temp_high": 19, "temp_low": 10, "rainfall_mm": 125, "condition": "Pleasant", "best_time": True},
            5:  {"temp_high": 23, "temp_low": 15, "rainfall_mm": 138, "condition": "Pleasant", "best_time": True},
            6:  {"temp_high": 26, "temp_low": 18, "rainfall_mm": 168, "condition": "Rainy",    "best_time": False},
            7:  {"temp_high": 30, "temp_low": 22, "rainfall_mm": 154, "condition": "Hot",      "best_time": False},
            8:  {"temp_high": 31, "temp_low": 23, "rainfall_mm": 168, "condition": "Hot",      "best_time": False},
            9:  {"temp_high": 27, "temp_low": 20, "rainfall_mm": 210, "condition": "Rainy",    "best_time": False},
            10: {"temp_high": 22, "temp_low": 14, "rainfall_mm": 198, "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 17, "temp_low": 8,  "rainfall_mm": 93,  "condition": "Pleasant", "best_time": True},
            12: {"temp_high": 12, "temp_low": 3,  "rainfall_mm": 51,  "condition": "Cold",     "best_time": False},
        },
        "attractions": [
            {
                "name": "Senso-ji Temple, Asakusa",
                "type": "Temple",
                "rating": 4.7,
                "description": "Tokyo's oldest temple with the iconic Kaminarimon gate and Nakamise shopping street.",
                "avg_cost": 0,
                "duration_hours": 2,
            },
            {
                "name": "Shibuya Crossing & Hachiko",
                "type": "Culture",
                "rating": 4.5,
                "description": "The world's busiest pedestrian crossing, best viewed from Starbucks or Magnet by Shibuya109.",
                "avg_cost": 0,
                "duration_hours": 1,
            },
            {
                "name": "Tsukiji Outer Market",
                "type": "Food",
                "rating": 4.7,
                "description": "Street food paradise — fresh sushi, tamagoyaki, wagyu skewers, and matcha treats.",
                "avg_cost": 3000,
                "duration_hours": 3,
            },
            {
                "name": "TeamLab Borderless",
                "type": "Culture",
                "rating": 4.8,
                "description": "Immersive digital art museum where projections flow through rooms with no boundaries.",
                "avg_cost": 3800,
                "duration_hours": 3,
            },
            {
                "name": "Meiji Shrine & Harajuku",
                "type": "Temple",
                "rating": 4.6,
                "description": "Tranquil Shinto shrine in a forest clearing, followed by quirky Takeshita Street fashion.",
                "avg_cost": 0,
                "duration_hours": 3,
            },
            {
                "name": "Akihabara Electric Town",
                "type": "Culture",
                "rating": 4.4,
                "description": "Neon-drenched district for anime, manga, retro games, and maid cafés.",
                "avg_cost": 2000,
                "duration_hours": 3,
            },
            {
                "name": "Ramen Street (Tokyo Station)",
                "type": "Food",
                "rating": 4.5,
                "description": "Underground lane of eight curated ramen shops representing Japan's best regional styles.",
                "avg_cost": 1200,
                "duration_hours": 1.5,
            },
            {
                "name": "Tokyo Skytree",
                "type": "Culture",
                "rating": 4.5,
                "description": "634 m broadcasting tower with observation decks offering views to Mount Fuji on clear days.",
                "avg_cost": 3100,
                "duration_hours": 2,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 5000,  "meal_avg": 1000, "local_transport_per_day": 1000},
            "mid":     {"hotel_per_night": 15000, "meal_avg": 3000, "local_transport_per_day": 1500},
            "luxury":  {"hotel_per_night": 50000, "meal_avg": 10000, "local_transport_per_day": 5000},
        },
        "flights": {
            "delhi":    {"airlines": ["Japan Airlines", "ANA", "Air India"],  "price_range": {"min": 30000, "max": 75000}, "duration_hours": 8.0},
            "mumbai":   {"airlines": ["ANA", "Japan Airlines"],               "price_range": {"min": 32000, "max": 78000}, "duration_hours": 9.0},
            "london":   {"airlines": ["Japan Airlines", "British Airways", "ANA"], "price_range": {"min": 450, "max": 1200}, "duration_hours": 12.0},
            "new york": {"airlines": ["ANA", "Japan Airlines", "Delta"],      "price_range": {"min": 600,   "max": 1500},  "duration_hours": 14.0},
            "singapore": {"airlines": ["Singapore Airlines", "ANA", "Scoot"], "price_range": {"min": 180,   "max": 500},   "duration_hours": 7.5},
        },
        "tips": [
            "Get a 7-day Japan Rail Pass (¥50,000) if you plan to visit Kyoto/Osaka too.",
            "IC cards (Suica/Pasmo) work on all trains, buses, and even convenience stores.",
            "Convenience stores (7-Eleven, Lawson) have excellent, cheap meals — don't overlook them.",
            "Tipping is considered rude in Japan — the service is already impeccable.",
            "Visit Shibuya Crossing at night for the full neon experience.",
            "Book TeamLab tickets online in advance — they sell out days ahead.",
        ],
    },

    # -----------------------------------------------------------------------
    # 9. SHIMLA, INDIA — Hill Station, Heritage, Mountains
    # -----------------------------------------------------------------------
    "shimla": {
        "display_name": "Shimla",
        "country": "India",
        "currency": "INR",
        "description": (
            "The erstwhile summer capital of British India, Shimla is a stunning hill station "
            "known for its colonial architecture, pedestrian-friendly Mall Road, and panoramic "
            "Himalayan views. Perfect for family getaways and snowy winters."
        ),
        "weather": {
            1:  {"temp_high": 10, "temp_low": 2,  "rainfall_mm": 50,  "condition": "Cold",     "best_time": True},
            2:  {"temp_high": 11, "temp_low": 3,  "rainfall_mm": 60,  "condition": "Cold",     "best_time": True},
            3:  {"temp_high": 15, "temp_low": 6,  "rainfall_mm": 50,  "condition": "Pleasant", "best_time": True},
            4:  {"temp_high": 20, "temp_low": 11, "rainfall_mm": 40,  "condition": "Pleasant", "best_time": True},
            5:  {"temp_high": 24, "temp_low": 14, "rainfall_mm": 50,  "condition": "Pleasant", "best_time": True},
            6:  {"temp_high": 25, "temp_low": 16, "rainfall_mm": 170, "condition": "Rainy",    "best_time": False},
            7:  {"temp_high": 22, "temp_low": 15, "rainfall_mm": 350, "condition": "Rainy",    "best_time": False},
            8:  {"temp_high": 21, "temp_low": 15, "rainfall_mm": 300, "condition": "Rainy",    "best_time": False},
            9:  {"temp_high": 21, "temp_low": 14, "rainfall_mm": 150, "condition": "Pleasant", "best_time": True},
            10: {"temp_high": 19, "temp_low": 11, "rainfall_mm": 30,  "condition": "Pleasant", "best_time": True},
            11: {"temp_high": 15, "temp_low": 7,  "rainfall_mm": 15,  "condition": "Cold",     "best_time": True},
            12: {"temp_high": 12, "temp_low": 4,  "rainfall_mm": 20,  "condition": "Cold",     "best_time": True},
        },
        "attractions": [
            {
                "name": "The Ridge & Mall Road",
                "type": "Culture",
                "rating": 4.6,
                "description": "Pedestrian-only hub of Shimla with colonial buildings, cafes, and stunning views.",
                "avg_cost": 500,
                "duration_hours": 3,
            },
            {
                "name": "Jakhoo Temple",
                "type": "Temple",
                "rating": 4.4,
                "description": "Ancient temple dedicated to Lord Hanuman, featuring a massive 108ft statue.",
                "avg_cost": 200,
                "duration_hours": 2,
            },
            {
                "name": "Kufri",
                "type": "Adventure",
                "rating": 4.3,
                "description": "Nearby hill station famous for winter sports, skiing, and yak rides.",
                "avg_cost": 1500,
                "duration_hours": 5,
            },
            {
                "name": "Viceregal Lodge",
                "type": "Culture",
                "rating": 4.5,
                "description": "Majestic colonial building that formerly housed the British Viceroy of India.",
                "avg_cost": 100,
                "duration_hours": 1.5,
            },
            {
                "name": "Toy Train Ride (Kalka-Shimla)",
                "type": "Nature",
                "rating": 4.8,
                "description": "UNESCO World Heritage narrow-gauge railway offering scenic mountain views.",
                "avg_cost": 800,
                "duration_hours": 5,
            },
        ],
        "avg_costs": {
            "budget":  {"hotel_per_night": 1000,  "meal_avg": 200,  "local_transport_per_day": 200},
            "mid":     {"hotel_per_night": 3500,  "meal_avg": 600,  "local_transport_per_day": 500},
            "luxury":  {"hotel_per_night": 12000, "meal_avg": 1500, "local_transport_per_day": 1500},
        },
        "flights": {
            "delhi":    {"airlines": ["Alliance Air", "IndiGo"], "price_range": {"min": 3500, "max": 7500},  "duration_hours": 1.2},
            "mumbai":   {"airlines": ["IndiGo", "Vistara"],      "price_range": {"min": 6000, "max": 12000}, "duration_hours": 4.0},
            "bangalore": {"airlines": ["IndiGo", "Air India"],   "price_range": {"min": 7000, "max": 15000}, "duration_hours": 4.5},
            "chandigarh": {"airlines": ["Road/Cab only"],        "price_range": {"min": 2500, "max": 4000},  "duration_hours": 3.5},
        },
        "tips": [
            "Wear comfortable walking shoes; vehicles are banned on Mall Road.",
            "Beware of monkeys at Jakhoo Temple — hold onto your glasses and phones!",
            "Book the Kalka-Shimla Toy Train well in advance.",
            "Carry heavy woolens if visiting between December and February.",
            "Try the local Himachali Dham and fresh baked goods from colonial-era bakeries.",
        ],
    },
}


# ---------------------------------------------------------------------------
# MONTH_NAMES helper — used by tools for human-readable output.
# ---------------------------------------------------------------------------
MONTH_NAMES = {
    1: "January", 2: "February", 3: "March", 4: "April",
    5: "May", 6: "June", 7: "July", 8: "August",
    9: "September", 10: "October", 11: "November", 12: "December",
}


# ---------------------------------------------------------------------------
# Quick-access helpers
# ---------------------------------------------------------------------------

def get_destination_names() -> list:
    """Return a sorted list of all available destination keys."""
    return sorted(DESTINATIONS.keys())


def find_similar_destinations(query: str) -> list:
    """Return destinations whose names partially match *query*."""
    query_lower = query.lower().strip()
    matches = []
    for key, dest in DESTINATIONS.items():
        if (query_lower in key
                or query_lower in dest["display_name"].lower()
                or query_lower in dest["country"].lower()):
            matches.append(dest["display_name"])
    return matches

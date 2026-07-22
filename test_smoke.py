"""Quick smoke test for TravelMate AI backend."""
import sys
try:
    from travel_data import DESTINATIONS, MONTH_NAMES, find_similar_destinations
    print(f"[OK] travel_data: {len(DESTINATIONS)} destinations loaded")

    from tools import (get_weather, search_attractions, calculate_budget,
                       search_flights, generate_itinerary_data, TOOLS_SCHEMA)
    print(f"[OK] tools: {len(TOOLS_SCHEMA)} tool schemas defined")

    # Test each tool
    w = get_weather("goa", 12)
    assert "error" not in w, f"get_weather error: {w}"
    print(f"[OK] get_weather: Goa in Dec = {w['condition']}, {w['temp_high']}C")

    a = search_attractions("paris", interests=["Culture"])
    assert "error" not in a, f"search_attractions error: {a}"
    print(f"[OK] search_attractions: Paris Culture = {a['total_found']} found")

    b = calculate_budget("tokyo", days=5, travelers=2, budget_level="mid")
    assert "error" not in b, f"calculate_budget error: {b}"
    print(f"[OK] calculate_budget: Tokyo 5d/2p = {b['currency']} {b['total']:,}")

    f = search_flights("delhi", "bali", travelers=2)
    assert "error" not in f, f"search_flights error: {f}"
    print(f"[OK] search_flights: Delhi->Bali cheapest = {f['cheapest']['airline']}")

    i = generate_itinerary_data("dubai", days=3)
    assert "error" not in i, f"generate_itinerary error: {i}"
    print(f"[OK] generate_itinerary_data: Dubai 3d = {len(i['daily_plan'])} days")

    # Test edge cases
    err1 = get_weather("atlantis", 6)
    assert "error" in err1, "Should error on unknown destination"
    print(f"[OK] Edge case: unknown destination handled")

    err2 = get_weather("goa", 13)
    assert "error" in err2, "Should error on invalid month"
    print(f"[OK] Edge case: invalid month handled")

    # Test agent (fallback mode)
    from agent import TravelAgent
    agent = TravelAgent()
    result = agent.plan_trip("Plan a 4 day budget trip to Manali from Delhi in December")
    assert "steps" in result, "Agent should return steps"
    assert "itinerary" in result, "Agent should return itinerary"
    assert result["mode"] == "fallback", "Should be in fallback mode"
    print(f"[OK] Agent fallback: {len(result['steps'])} steps, mode={result['mode']}")

    print("\n=== ALL TESTS PASSED ===")

except Exception as e:
    print(f"[FAIL] {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

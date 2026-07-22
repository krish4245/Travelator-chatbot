"""
agent.py — TravelMate AI ReAct Agent powered by Google Gemini.

Implements the Reason-Act-Observe loop:
  1. THINK  — LLM reasons about what to do next.
  2. ACT    — LLM emits a tool call which the agent executes.
  3. OBSERVE — Tool output is fed back to the LLM.
  4. RESULT — LLM produces the final answer.

A FALLBACK mode provides a fully scripted demo when GEMINI_API_KEY is not set.
"""

from __future__ import annotations

import json
import logging
import os
import re
import time
from datetime import datetime

from tools import (
    get_weather,
    search_attractions,
    calculate_budget,
    search_flights,
    generate_itinerary_data,
    TOOLS_SCHEMA,
)

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("TravelAgent")

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
MAX_REACT_ITERATIONS = 10

# Regex patterns for parsing LLM output
_THINK_RE = re.compile(r"THINK:\s*(.+?)(?=\n(?:ACT:|RESULT:)|$)", re.DOTALL)
_ACT_RE = re.compile(r"ACT:\s*(\w+)\((\{.*?\})\)", re.DOTALL)
_RESULT_RE = re.compile(r"RESULT:\s*(.+)", re.DOTALL)


def _build_system_prompt() -> str:
    """Return the system prompt that instructs Gemini to follow the ReAct pattern."""
    tools_desc = json.dumps(TOOLS_SCHEMA, indent=2)

    return f"""You are **TravelMate AI**, an expert travel-planning assistant.

You MUST follow the **ReAct** (Reason → Act → Observe) pattern strictly.

## Available Tools
{tools_desc}

## Response Format — follow EXACTLY

At every turn respond with **exactly one** of these blocks:

### Option A — Thinking
```
THINK: <your reasoning about what information you still need>
ACT: <tool_name>({{"param1": "value1", "param2": "value2"}})
```

### Option B — Final Answer (only when you have gathered ALL information)
```
RESULT: <Your comprehensive travel plan summary in markdown>
```

## Rules
1. **Always start** with a THINK step explaining your plan.
2. Call **one tool at a time**. Wait for the OBSERVE result before the next step.
3. Recommended order:
   a. `get_weather` — check weather for the travel month.
   b. `search_attractions` — find activities matching the traveler's interests.
   c. `calculate_budget` — compute a cost breakdown.
   d. `search_flights` — look up flights (if origin city is mentioned).
   e. `generate_itinerary_data` — create a day-by-day itinerary.
4. Use the `OBSERVE:` data to inform subsequent reasoning.
5. When you have enough information, output a **RESULT:** block with a rich,
   markdown-formatted travel plan including weather, top attractions, budget
   breakdown, flight options, and a day-by-day itinerary.
6. If a destination is not found, suggest alternatives from the error message.
7. Extract the destination, month, number of days, number of travelers,
   budget level, origin city, and interests from the user's query. Use
   reasonable defaults when not specified (e.g. mid budget, current month,
   3 days, 1 traveler).
8. **NEVER** invent data. Only use data returned by tools.
9. Keep tool parameter values as simple strings/integers. Destination names
   should be single words (e.g. "goa", "paris", "tokyo").
"""


# ---------------------------------------------------------------------------
# TravelAgent class
# ---------------------------------------------------------------------------

class TravelAgent:
    """ReAct travel-planning agent backed by Google Gemini (or fallback)."""

    # Models to try in order — different models may have separate quota pools
    MODELS = ["gemini-2.5-flash", "gemini-2.0-flash-lite"]

    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY", "").strip()
        self.model = None
        self._genai = None

        if self.api_key and self.api_key != "your_gemini_api_key_here":
            try:
                import google.generativeai as genai
                genai.configure(api_key=self.api_key)
                self._genai = genai
                # Try each model until one works
                for model_name in self.MODELS:
                    try:
                        self.model = genai.GenerativeModel(model_name)
                        self._current_model_name = model_name
                        logger.info("Gemini model '%s' initialised successfully.", model_name)
                        break
                    except Exception:
                        logger.warning("Model '%s' not available, trying next...", model_name)
                if self.model is None:
                    logger.warning("No Gemini model available — using fallback mode.")
            except Exception as exc:
                logger.warning("Failed to initialise Gemini: %s — using fallback mode.", exc)
                self.model = None
        else:
            logger.info("GEMINI_API_KEY not set — running in FALLBACK demo mode.")

        # Tool registry
        self.tools = {
            "get_weather": get_weather,
            "search_attractions": search_attractions,
            "calculate_budget": calculate_budget,
            "search_flights": search_flights,
            "generate_itinerary_data": generate_itinerary_data,
        }

    # -----------------------------------------------------------------------
    # Public API
    # -----------------------------------------------------------------------

    def plan_trip(self, user_query: str) -> dict:
        """Plan a trip using the ReAct loop (or fallback).

        Args:
            user_query: Natural-language travel request from the user.

        Returns:
            {
                "steps": [{"type": "think"|"act"|"observe"|"result", "content": ...}, ...],
                "itinerary": { ... },       # from generate_itinerary_data
                "budget": { ... },          # from calculate_budget
                "weather": { ... },         # from get_weather
                "flights": { ... } | None,  # from search_flights (if applicable)
                "attractions": { ... },     # from search_attractions
                "mode": "gemini" | "fallback"
            }
        """
        if self.model is not None:
            try:
                result = self._react_loop(user_query)
                # If we got error steps only, fallback
                if result.get("steps") and all(s.get("type") == "error" for s in result["steps"]):
                    logger.warning("ReAct loop returned only errors — falling back to scripted mode.")
                    return self._fallback_plan(user_query)
                return result
            except Exception as exc:
                logger.warning("ReAct loop failed (%s) — falling back to scripted mode.", exc)
                return self._fallback_plan(user_query)
        return self._fallback_plan(user_query)

    # -----------------------------------------------------------------------
    # Gemini ReAct loop
    # -----------------------------------------------------------------------

    def _react_loop(self, user_query: str) -> dict:
        """Execute the full ReAct loop with Gemini."""
        steps: list[dict] = []
        tool_results: dict[str, dict] = {}  # keyed by tool name
        system_prompt = _build_system_prompt()

        # Conversation history fed to the model
        conversation = [
            {"role": "user", "parts": [system_prompt + "\n\nUser query: " + user_query]},
        ]

        for iteration in range(1, MAX_REACT_ITERATIONS + 1):
            logger.info("ReAct iteration %d", iteration)

            try:
                text = self._call_gemini_with_retry(conversation)
            except Exception as exc:
                logger.error("Gemini API error (all retries exhausted): %s", exc)
                steps.append({"type": "error", "content": f"LLM error: {exc}"})
                break

            logger.info("LLM raw output:\n%s", text)

            # --- Check for RESULT first ---
            result_match = _RESULT_RE.search(text)
            if result_match and not _ACT_RE.search(text):
                # Also capture any final THINK
                think_match = _THINK_RE.search(text)
                if think_match:
                    steps.append({"type": "think", "content": think_match.group(1).strip()})

                final_summary = result_match.group(1).strip()
                steps.append({"type": "result", "content": final_summary})
                break

            # --- Parse THINK ---
            think_match = _THINK_RE.search(text)
            if think_match:
                steps.append({"type": "think", "content": think_match.group(1).strip()})

            # --- Parse ACT ---
            act_match = _ACT_RE.search(text)
            if act_match:
                tool_name = act_match.group(1)
                try:
                    tool_args = json.loads(act_match.group(2))
                except json.JSONDecodeError:
                    # Try to fix common JSON issues (single quotes)
                    raw = act_match.group(2).replace("'", '"')
                    try:
                        tool_args = json.loads(raw)
                    except json.JSONDecodeError as je:
                        steps.append({"type": "error", "content": f"Failed to parse tool args: {je}"})
                        conversation.append({
                            "role": "model",
                            "parts": [text],
                        })
                        conversation.append({
                            "role": "user",
                            "parts": [
                                "OBSERVE: Error — could not parse your tool arguments. "
                                "Please use valid JSON with double quotes."
                            ],
                        })
                        continue

                steps.append({
                    "type": "act",
                    "content": f"{tool_name}({json.dumps(tool_args)})",
                    "tool": tool_name,
                    "args": tool_args,
                })

                # Execute tool
                observe = self._execute_tool(tool_name, tool_args)
                tool_results[tool_name] = observe
                observe_text = json.dumps(observe, indent=2, default=str)

                steps.append({"type": "observe", "content": observe_text})

                # Feed back to conversation
                conversation.append({
                    "role": "model",
                    "parts": [text],
                })
                conversation.append({
                    "role": "user",
                    "parts": [f"OBSERVE: {observe_text}"],
                })
            else:
                # No ACT and no RESULT — nudge the model
                if not result_match:
                    conversation.append({
                        "role": "model",
                        "parts": [text],
                    })
                    conversation.append({
                        "role": "user",
                        "parts": [
                            "Please continue. If you need more data, call a tool with "
                            "ACT: tool_name({...}). If you have all the information, "
                            "respond with RESULT: <your final travel plan>."
                        ],
                    })

        # Compile final output
        return self._compile_output(steps, tool_results, mode="gemini")

    # -----------------------------------------------------------------------
    # Gemini API call with retry & model switching
    # -----------------------------------------------------------------------

    def _call_gemini_with_retry(self, conversation, max_retries=3):
        """Call Gemini with retry logic. On 429 errors, try alternate models."""
        last_error = None
        models_to_try = list(self.MODELS)  # copy

        # Put current model first
        current = getattr(self, '_current_model_name', models_to_try[0])
        if current in models_to_try:
            models_to_try.remove(current)
            models_to_try.insert(0, current)

        for model_name in models_to_try:
            for attempt in range(max_retries):
                try:
                    model = self._genai.GenerativeModel(model_name)
                    response = model.generate_content(conversation)
                    text = response.text.strip()
                    # Success — update current model
                    if model_name != current:
                        self.model = model
                        self._current_model_name = model_name
                        logger.info("Switched to model '%s' successfully.", model_name)
                    return text
                except Exception as exc:
                    last_error = exc
                    err_str = str(exc)
                    if "429" in err_str:
                        wait_time = min(5 * (attempt + 1), 15)
                        logger.warning(
                            "Rate limited on '%s' (attempt %d/%d). Waiting %ds...",
                            model_name, attempt + 1, max_retries, wait_time
                        )
                        time.sleep(wait_time)
                    elif "403" in err_str:
                        logger.warning("Access denied on '%s': %s — trying next model.", model_name, exc)
                        break  # Try next model immediately
                    else:
                        logger.error("Non-retryable error on '%s': %s", model_name, exc)
                        break  # Try next model

            logger.warning("All retries exhausted for model '%s'.", model_name)

        # All models failed — fall back to scripted mode
        logger.warning("All Gemini models exhausted. Raising error.")
        raise last_error or Exception("All Gemini models unavailable")

    # -----------------------------------------------------------------------
    # Tool execution
    # -----------------------------------------------------------------------

    def _execute_tool(self, tool_name: str, args: dict) -> dict:
        """Look up and call a registered tool, returning its result dict."""
        if tool_name not in self.tools:
            return {"error": f"Unknown tool '{tool_name}'. Available: {list(self.tools.keys())}"}

        func = self.tools[tool_name]
        try:
            # Cast types that may arrive as strings from the LLM
            if "month" in args:
                args["month"] = int(args["month"])
            if "days" in args:
                args["days"] = int(args["days"])
            if "travelers" in args:
                args["travelers"] = int(args["travelers"])

            result = func(**args)
            logger.info("Tool %s returned successfully.", tool_name)
            return result
        except Exception as exc:
            logger.error("Tool %s raised: %s", tool_name, exc)
            return {"error": f"Tool execution error: {exc}"}

    # -----------------------------------------------------------------------
    # Compile output
    # -----------------------------------------------------------------------

    @staticmethod
    def _compile_output(steps: list[dict], tool_results: dict, mode: str) -> dict:
        """Merge all tool results into a single response dict."""
        return {
            "steps": steps,
            "itinerary": tool_results.get("generate_itinerary_data"),
            "budget": tool_results.get("calculate_budget"),
            "weather": tool_results.get("get_weather"),
            "flights": tool_results.get("search_flights"),
            "attractions": tool_results.get("search_attractions"),
            "mode": mode,
        }

    # -----------------------------------------------------------------------
    # FALLBACK mode — fully scripted demo
    # -----------------------------------------------------------------------

    def _fallback_plan(self, user_query: str) -> dict:
        """Generate a convincing demo result without calling the Gemini API.

        Parses the user query for destination, month, days, budget, origin,
        and interests, then runs each tool in sequence with scripted think
        steps.
        """
        logger.info("Fallback mode: parsing query '%s'", user_query)

        params = self._parse_query(user_query)
        dest = params["destination"]
        month = params["month"]
        days = params["days"]
        travelers = params["travelers"]
        budget = params["budget"]
        origin = params["origin"]
        interests = params["interests"]

        steps: list[dict] = []
        tool_results: dict[str, dict] = {}

        # Step 1 — THINK + get_weather
        steps.append({
            "type": "think",
            "content": (
                f"The user wants to plan a trip to {dest.title()}. "
                f"Let me start by checking the weather for {MONTH_NAMES.get(month, 'the requested month')} "
                f"so I can advise on the best time to visit and what to pack."
            ),
        })
        weather_args = {"destination": dest, "month": month}
        steps.append({
            "type": "act",
            "content": f"get_weather({json.dumps(weather_args)})",
            "tool": "get_weather",
            "args": weather_args,
        })
        weather_result = get_weather(**weather_args)
        tool_results["get_weather"] = weather_result
        steps.append({"type": "observe", "content": json.dumps(weather_result, indent=2, default=str)})

        # Step 2 — THINK + search_attractions
        steps.append({
            "type": "think",
            "content": (
                f"The weather in {dest.title()} during {MONTH_NAMES.get(month, 'that month')} looks "
                f"{weather_result.get('condition', 'fine')}. "
                f"Now let me search for attractions"
                + (f" focusing on {', '.join(interests)}" if interests else "")
                + "."
            ),
        })
        attr_args: dict = {"destination": dest}
        if interests:
            attr_args["interests"] = interests
        attr_args["budget_level"] = budget
        steps.append({
            "type": "act",
            "content": f"search_attractions({json.dumps(attr_args)})",
            "tool": "search_attractions",
            "args": attr_args,
        })
        attr_result = search_attractions(**attr_args)
        tool_results["search_attractions"] = attr_result
        steps.append({"type": "observe", "content": json.dumps(attr_result, indent=2, default=str)})

        # Step 3 — THINK + calculate_budget
        steps.append({
            "type": "think",
            "content": (
                f"Found {attr_result.get('total_found', 'several')} attractions. "
                f"Now I'll calculate the budget for {days} days, {travelers} traveler(s), "
                f"at the {budget} level."
            ),
        })
        budget_args = {"destination": dest, "days": days, "travelers": travelers, "budget_level": budget}
        steps.append({
            "type": "act",
            "content": f"calculate_budget({json.dumps(budget_args)})",
            "tool": "calculate_budget",
            "args": budget_args,
        })
        budget_result = calculate_budget(**budget_args)
        tool_results["calculate_budget"] = budget_result
        steps.append({"type": "observe", "content": json.dumps(budget_result, indent=2, default=str)})

        # Step 4 — THINK + search_flights (if origin known)
        if origin:
            steps.append({
                "type": "think",
                "content": f"The user is traveling from {origin.title()}. Let me find flight options.",
            })
            flight_args = {"origin": origin, "destination": dest, "travelers": travelers}
            steps.append({
                "type": "act",
                "content": f"search_flights({json.dumps(flight_args)})",
                "tool": "search_flights",
                "args": flight_args,
            })
            flight_result = search_flights(**flight_args)
            tool_results["search_flights"] = flight_result
            steps.append({"type": "observe", "content": json.dumps(flight_result, indent=2, default=str)})

        # Step 5 — THINK + generate_itinerary_data
        steps.append({
            "type": "think",
            "content": (
                f"I now have weather, attractions, and budget data. "
                f"Let me generate a detailed {days}-day itinerary for {dest.title()}."
            ),
        })
        itin_args: dict = {"destination": dest, "days": days, "budget_level": budget}
        if interests:
            itin_args["interests"] = interests
        steps.append({
            "type": "act",
            "content": f"generate_itinerary_data({json.dumps(itin_args)})",
            "tool": "generate_itinerary_data",
            "args": itin_args,
        })
        itin_result = generate_itinerary_data(**itin_args)
        tool_results["generate_itinerary_data"] = itin_result
        steps.append({"type": "observe", "content": json.dumps(itin_result, indent=2, default=str)})

        # Final RESULT step
        summary = self._build_fallback_summary(tool_results, params)
        steps.append({"type": "result", "content": summary})

        return self._compile_output(steps, tool_results, mode="fallback")

    # -----------------------------------------------------------------------
    # Query parser (for fallback mode)
    # -----------------------------------------------------------------------

    @staticmethod
    def _parse_query(query: str) -> dict:
        """Extract trip parameters from a natural-language query."""
        query_lower = query.lower()

        # --- Destination ---
        from travel_data import DESTINATIONS
        destination = "goa"  # fallback default
        
        # 1. Try to find an explicit known destination first
        for key in DESTINATIONS:
            if key in query_lower:
                destination = key
                break
        else:
            # 2. Try to extract from natural language "to X" or "visit X" or "X trip"
            dest_match = re.search(r"(?:trip to|visit|go to|travel to|explore)\s+([a-z]+)", query_lower)
            if dest_match:
                destination = dest_match.group(1).strip()
            else:
                dest_match = re.search(r"([a-z]+)\s+(?:trip|vacation|holiday|getaway)", query_lower)
                if dest_match:
                    destination = dest_match.group(1).strip()

        # --- Month ---
        from travel_data import MONTH_NAMES
        month = datetime.now().month  # default to current month
        for num, name in MONTH_NAMES.items():
            if name.lower() in query_lower:
                month = num
                break

        # --- Days ---
        days = 3  # default
        day_match = re.search(r"(\d+)\s*(?:days?|nights?)", query_lower)
        if day_match:
            days = min(int(day_match.group(1)), 14)

        # --- Travelers ---
        travelers = 1
        trav_match = re.search(r"(\d+)\s*(?:people|person|travelers?|travellers?|friends?|couple)", query_lower)
        if trav_match:
            travelers = int(trav_match.group(1))
        if "couple" in query_lower and travelers == 1:
            travelers = 2

        # --- Budget ---
        budget = "mid"
        if any(w in query_lower for w in ("budget", "cheap", "backpack", "affordable")):
            budget = "budget"
        elif any(w in query_lower for w in ("luxury", "premium", "5 star", "five star", "splurge")):
            budget = "luxury"

        # --- Origin ---
        origin = None
        origin_match = re.search(r"from\s+([a-z\s]+?)(?:\s+to\s+|\s*$|\s*,)", query_lower)
        if origin_match:
            origin = origin_match.group(1).strip()

        # --- Interests ---
        interest_keywords = {
            "beach": "Beach", "beaches": "Beach",
            "temple": "Temple", "temples": "Temple", "spiritual": "Temple",
            "nature": "Nature", "wildlife": "Nature", "backwater": "Nature",
            "adventure": "Adventure", "trekking": "Adventure", "hiking": "Adventure",
            "culture": "Culture", "heritage": "Culture", "history": "Culture",
            "food": "Food", "cuisine": "Food", "culinary": "Food",
            "nightlife": "Nightlife", "party": "Nightlife", "clubs": "Nightlife",
        }
        interests = []
        for kw, cat in interest_keywords.items():
            if kw in query_lower and cat not in interests:
                interests.append(cat)

        return {
            "destination": destination,
            "month": month,
            "days": max(days, 1),
            "travelers": max(travelers, 1),
            "budget": budget,
            "origin": origin,
            "interests": interests if interests else None,
        }

    # -----------------------------------------------------------------------
    # Fallback summary builder
    # -----------------------------------------------------------------------

    @staticmethod
    def _build_fallback_summary(tool_results: dict, params: dict) -> str:
        """Build a rich markdown summary from collected tool results."""
        weather = tool_results.get("get_weather", {})
        attractions = tool_results.get("search_attractions", {})
        budget = tool_results.get("calculate_budget", {})
        flights = tool_results.get("search_flights")
        itinerary = tool_results.get("generate_itinerary_data", {})
        dest_name = weather.get("destination", params["destination"].title())
        currency = weather.get("currency", "")

        lines = [
            f"# 🌍 Your {params['days']}-Day Trip to {dest_name}",
            "",
            f"## ☀️ Weather in {weather.get('month', '')}",
            f"- **Temperature:** {weather.get('temp_low', '?')}°C – {weather.get('temp_high', '?')}°C",
            f"- **Condition:** {weather.get('condition', 'N/A')}",
            f"- **Rainfall:** {weather.get('rainfall_mm', '?')} mm",
            f"- **Best time to visit?** {'✅ Yes!' if weather.get('is_best_time') else '⚠️ Not ideal, but still doable'}",
            "",
        ]

        # Packing tips
        packing = weather.get("packing_tips", [])
        if packing:
            lines.append("**🎒 Packing Tips:** " + ", ".join(packing))
            lines.append("")

        # Top attractions
        attrs = attractions.get("attractions", [])[:5]
        if attrs:
            lines.append("## 🏛️ Top Attractions")
            for a in attrs:
                lines.append(
                    f"- **{a['name']}** ({a['type']}) — ⭐ {a['rating']} | "
                    f"{currency} {a['cost']} | {a['duration_hours']}h — {a['description']}"
                )
            lines.append("")

        # Budget
        if budget and "breakdown" not in budget.get("error", ""):
            bd = budget.get("breakdown", {})
            lines += [
                f"## 💰 Budget Breakdown ({budget.get('budget_level', 'mid').title()} tier)",
                f"| Category | Cost ({currency}) |",
                f"|---|---|",
                f"| Accommodation | {bd.get('accommodation', 0):,} |",
                f"| Food | {bd.get('food', 0):,} |",
                f"| Local Transport | {bd.get('local_transport', 0):,} |",
                f"| Activities | {bd.get('activities', 0):,} |",
                f"| Miscellaneous | {bd.get('miscellaneous', 0):,} |",
                f"| **Total** | **{budget.get('total', 0):,}** |",
                f"| **Per Person** | **{budget.get('per_person', 0):,}** |",
                "",
            ]

        # Flights
        if flights and "error" not in flights:
            lines.append(f"## ✈️ Flights from {flights.get('origin', '?')}")
            for opt in flights.get("options", []):
                lines.append(
                    f"- **{opt['airline']}** — {currency} {opt['price_per_person']:,}/person | "
                    f"{opt['duration_hours']}h | {opt['type']}"
                )
            lines.append("")

        # Day-by-day itinerary
        daily = itinerary.get("daily_plan", [])
        if daily:
            lines.append("## 📅 Day-by-Day Itinerary")
            for day in daily:
                lines.append(f"\n### {day['title']}")
                for act in day.get("activities", []):
                    lines.append(
                        f"- {act.get('icon', '📍')} **{act['time']}** — {act['activity']} "
                        f"({currency} {act['cost']})"
                    )
            lines.append("")

        # Tips
        tips = itinerary.get("tips", [])
        if tips:
            lines.append("## 💡 Local Tips")
            for tip in tips:
                lines.append(f"- {tip}")

        return "\n".join(lines)


# ---------------------------------------------------------------------------
# Month names import for fallback summary
# ---------------------------------------------------------------------------
from travel_data import MONTH_NAMES  # noqa: E402 — used inside _parse_query

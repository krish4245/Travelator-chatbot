"""
server.py — Flask API server for TravelMate AI.

Endpoints
---------
GET  /              → Serves the frontend (index.html)
GET  /api/health    → Health-check / version info
POST /api/plan      → Accepts a travel query, runs the ReAct agent, returns the plan
"""

from __future__ import annotations

import logging
import os
import traceback

from dotenv import load_dotenv
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

from agent import TravelAgent

# ---------------------------------------------------------------------------
# Initialisation
# ---------------------------------------------------------------------------
load_dotenv()  # Load .env variables (GEMINI_API_KEY, etc.)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("server")

app = Flask(__name__, static_folder=".", static_url_path="")
CORS(app)  # Allow cross-origin requests from the frontend

agent = TravelAgent()

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    """Serve the frontend HTML file."""
    return send_from_directory(".", "index.html")


@app.route("/api/health")
def health():
    """Health check endpoint — confirms the server and agent are alive."""
    return jsonify({
        "status": "ok",
        "agent": "TravelMate AI",
        "version": "1.0.0",
        "mode": "gemini" if agent.model is not None else "fallback",
    })


@app.route("/api/plan", methods=["POST"])
def plan_trip():
    """Accept a travel query and return the full agent plan.

    Request JSON:
        { "query": "Plan a 5-day trip to Bali in August on a budget from Delhi" }

    Response JSON:
        {
            "steps":       [...],   // ReAct reasoning trace
            "itinerary":   {...},   // Day-by-day plan
            "budget":      {...},   // Cost breakdown
            "weather":     {...},   // Weather info
            "flights":     {...},   // Flight options (may be null)
            "attractions": {...},   // Top attractions
            "mode":        "gemini" | "fallback"
        }
    """
    # --- Validate request body ---
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be valid JSON."}), 400

    query = data.get("query", "").strip()
    if not query:
        return jsonify({"error": "Please provide a travel query in the 'query' field."}), 400

    if len(query) > 1000:
        return jsonify({"error": "Query is too long. Please keep it under 1000 characters."}), 400

    # --- Run agent ---
    try:
        logger.info("Received query: %s", query)
        result = agent.plan_trip(query)
        logger.info("Agent returned %d steps (mode=%s).", len(result.get("steps", [])), result.get("mode"))
        return jsonify(result)
    except Exception as exc:
        logger.error("Agent error:\n%s", traceback.format_exc())
        return jsonify({
            "error": f"An error occurred while planning your trip: {str(exc)}",
        }), 500


# ---------------------------------------------------------------------------
# Error handlers
# ---------------------------------------------------------------------------

@app.errorhandler(404)
def not_found(_):
    return jsonify({"error": "Resource not found."}), 404


@app.errorhandler(405)
def method_not_allowed(_):
    return jsonify({"error": "HTTP method not allowed."}), 405


@app.errorhandler(500)
def internal_error(_):
    return jsonify({"error": "Internal server error."}), 500


# ---------------------------------------------------------------------------
# Entrypoint
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "true").lower() in ("1", "true", "yes")
    logger.info("Starting TravelMate AI server on port %d (debug=%s)", port, debug)
    app.run(host="0.0.0.0", port=port, debug=debug)

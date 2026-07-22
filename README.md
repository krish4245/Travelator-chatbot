# 🧳 TravelMate AI — Agentic Travel Planning Agent

An intelligent AI travel planning agent that uses the **ReAct (Reason + Act) pattern** with **Google Gemini** to autonomously plan trips. The agent thinks, calls tools, observes results, and iterates until it generates a complete personalized itinerary.

## 🏗️ Architecture

```
User Query → Flask Server → TravelAgent (ReAct Loop)
                                    ↓
                              ┌─ THINK: Analyze what info is needed
                              ├─ ACT: Call a tool (weather/flights/etc.)
                              ├─ OBSERVE: Process tool results
                              └─ REPEAT until complete
                                    ↓
                              Final Itinerary → Beautiful Web UI
```

## 🛠️ Agent Tools

| Tool | Purpose |
|------|---------|
| `get_weather` | Weather forecast for destination by month |
| `search_attractions` | Top attractions filtered by interests |
| `calculate_budget` | Detailed budget breakdown (transport, stay, food, activities) |
| `search_flights` | Flight options between cities |
| `generate_itinerary_data` | Day-by-day travel plan with activities |

## 🚀 Quick Start

### 1. Get a Gemini API Key (Free)
Visit [Google AI Studio](https://aistudio.google.com/apikey) and create a free API key.

### 2. Configure Environment
```bash
# Create .env file
echo "GEMINI_API_KEY=your_key_here" > .env
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Run the Server
```bash
python server.py
```

### 5. Open in Browser
Navigate to **http://localhost:5000**

## 📁 Project Structure

```
├── index.html          # Frontend — stunning glassmorphic UI
├── styles.css          # Premium dark theme with animations
├── app.js              # Frontend logic — renders agent steps & itinerary
├── server.py           # Flask API server
├── agent.py            # 🧠 ReAct agent with Gemini (core logic)
├── tools.py            # 🔧 5 agent tools with schemas
├── travel_data.py      # 📊 Curated database — 8 destinations
├── requirements.txt    # Python dependencies
├── .env                # API key (not committed)
├── .env.example        # API key template
└── .gitignore          # Protects .env from git
```

## 🎯 Tech Stack

- **AI Model**: Google Gemini 2.0 Flash (via `google-generativeai` SDK)
- **Agent Pattern**: ReAct (Reason + Act) — industry-standard agentic pattern
- **Backend**: Python + Flask
- **Frontend**: HTML + CSS + JavaScript (glassmorphic dark theme)
- **Data**: Curated travel database (8 destinations, 12-month weather, real attractions)

## 💡 Key Features

- **Autonomous Reasoning**: The agent decides which tools to call and in what order
- **Visible Thinking**: Watch the agent's thought process in real-time
- **5 Custom Tools**: Weather, attractions, budget, flights, itinerary
- **8 Destinations**: Goa, Manali, Jaipur, Kerala, Paris, Bali, Dubai, Tokyo
- **Fallback Mode**: Works without API key using pre-scripted demo
- **Budget-Aware**: Plans trips within your specified budget
- **Interest-Based**: Filters attractions by your interests (adventure, culture, food, etc.)

## 🎬 Demo Video Script (90-120 seconds)

| Time | Show | Say |
|------|------|-----|
| 0-15s | Title + architecture diagram | "I built TravelMate AI, an agentic travel planner using the ReAct pattern with Google Gemini" |
| 15-30s | agent.py — ReAct loop code | "The agent uses a Reason-Act-Observe loop. It autonomously decides which tools to call" |
| 30-45s | tools.py — tool definitions | "I built 5 tools: weather, attractions, budget calculator, flight search, and itinerary generator" |
| 45-90s | Live demo — type query, watch agent think | "Watch the agent think... calling weather tool... searching attractions... calculating budget..." |
| 90-110s | Final itinerary display | "The agent generated a complete day-by-day plan within budget" |
| 110-120s | Closing | "This demonstrates agentic AI, tool calling, and building AI products for travel" |

## 📝 Built For

Tabhi Inc. / Mondee — Internship Application Demo (Class of 2027)

---

*Built with ❤️ using Agentic AI, ReAct Pattern, and Google Gemini*

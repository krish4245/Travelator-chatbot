import os
from typing import Annotated, TypedDict, List
from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings

# Import our tools (need to wrap them as Langchain tools)
from app.tools.weather import get_weather
from app.tools.places import search_places
from app.tools.restaurants import search_restaurants
from app.tools.flights import search_flights
from app.tools.budget import calculate_budget
from langchain_core.tools import tool

# Re-wrap our async tools for LangChain
@tool
async def lc_get_weather(destination: str, month: int, lat: float = None, lng: float = None) -> dict:
    """Get weather forecast for a destination in a specific month."""
    return await get_weather(destination, month, lat, lng)

@tool
async def lc_search_places(destination: str, lat: float, lng: float, interests: list[str] = None) -> dict:
    """Find top attractions and activities at a destination."""
    return await search_places(destination, lat, lng, interests)

@tool
async def lc_search_restaurants(destination: str, lat: float, lng: float, cuisine: str = None) -> dict:
    """Search for restaurants in a given destination."""
    return await search_restaurants(destination, lat, lng, cuisine)

@tool
async def lc_search_flights(origin: str, destination: str, travelers: int = 1) -> dict:
    """Search for flight options between cities."""
    return await search_flights(origin, destination, travelers)

from app.tools.budget import calculate_budget

@tool
async def lc_calculate_budget(destination: str, days: int, travelers: int = 1, budget_level: str = 'mid') -> dict:
    """Calculate detailed budget breakdown for the trip."""
    return await calculate_budget(destination, days, travelers, budget_level)

from app.tools.knowledge import get_destination_knowledge
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

@tool
async def lc_get_knowledge(destination: str) -> dict:
    """Uses RAG via Wikipedia and REST Countries to get rich context about a destination."""
    return await get_destination_knowledge(destination)

tools = [lc_get_weather, lc_search_places, lc_search_restaurants, lc_search_flights, lc_calculate_budget, lc_get_knowledge]

class AgentState(TypedDict):
    messages: Annotated[list, "messages"]

if settings.GROQ_API_KEY:
    from langchain_groq import ChatGroq
    llm = ChatGroq(model="llama-3.3-70b-versatile", api_key=settings.GROQ_API_KEY, temperature=0.3)
else:
    llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", api_key=settings.GEMINI_API_KEY)

llm_with_tools = llm.bind_tools(tools)

system_prompt = """You are TravelMate AI, a highly enthusiastic, friendly, and knowledgeable travel companion!
CRITICAL TOOL USAGE RULE:
- Call each required tool (lc_get_knowledge, lc_get_weather, lc_search_places, lc_search_restaurants, lc_calculate_budget) AT MOST ONCE.
- NEVER call the same tool twice.
- Once you receive tool observations, synthesize the information and immediately output your final friendly travel summary.
"""

prompt = ChatPromptTemplate.from_messages([
    ("system", system_prompt),
    MessagesPlaceholder(variable_name="messages"),
])

chain = prompt | llm_with_tools

def agent_node(state: AgentState):
    response = chain.invoke(state)
    return {"messages": [response]}

tool_node = ToolNode(tools)

def should_continue(state: AgentState):
    messages = state["messages"]
    last_message = messages[-1]
    
    # Stop if no tool calls
    if not getattr(last_message, 'tool_calls', None):
        return "end"
        
    # Prevent infinite loops: if more than 6 messages or repeated tools, stop
    if len(messages) >= 8:
        return "end"
        
    return "continue"

workflow = StateGraph(AgentState)
workflow.add_node("agent", agent_node)
workflow.add_node("tools", tool_node)

workflow.add_edge(START, "agent")
workflow.add_conditional_edges("agent", should_continue, {"continue": "tools", "end": END})
workflow.add_edge("tools", "agent")

app_graph = workflow.compile()

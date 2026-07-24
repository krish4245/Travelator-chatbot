import httpx
import logging
from langchain_community.retrievers import WikipediaRetriever

logger = logging.getLogger(__name__)

import asyncio

async def get_destination_knowledge(destination: str) -> dict:
    """Uses RAG (Retrieval-Augmented Generation) via Wikipedia and REST Countries to get rich context about a destination."""
    try:
        # 1. REST Countries API for facts
        country_info = {}
        async with httpx.AsyncClient(timeout=5.0) as client:
            DEST_TO_COUNTRY = {"goa": "india", "manali": "india", "tokyo": "japan", "paris": "france", "dubai": "uae", "bali": "indonesia", "mysore": "india", "jaipur": "india", "kerala": "india", "new york": "usa", "sydney": "australia", "singapore": "singapore", "cairo": "egypt", "rome": "italy", "london": "uk"}
            country = DEST_TO_COUNTRY.get(destination.lower(), destination)
            res = await client.get(f"https://restcountries.com/v3.1/name/{country}")
            if res.status_code == 200:
                data = res.json()[0]
                country_info = {
                    "name": data.get("name", {}).get("common"),
                    "capital": data.get("capital", [""])[0],
                    "region": data.get("region"),
                    "languages": list(data.get("languages", {}).values()),
                    "currencies": list(data.get("currencies", {}).keys()),
                    "timezones": data.get("timezones", [])
                }

        # 2. Wikipedia Retriever for RAG context
        retriever = WikipediaRetriever(top_k_results=2, doc_content_chars_max=1000)
        loop = asyncio.get_event_loop()
        docs = await loop.run_in_executor(None, retriever.invoke, destination)
        wiki_context = "\n".join([d.page_content for d in docs])

        return {
            "destination": destination,
            "facts": country_info,
            "cultural_historical_context": wiki_context
        }
    except Exception as e:
        logger.error(f"Knowledge API error: {e}")
        return {
            "destination": destination,
            "facts": {},
            "cultural_historical_context": "Known for its rich history and beautiful landscapes."
        }

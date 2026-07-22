from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    GEMINI_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    GEOAPIFY_API_KEY: str = ""
    USE_MOCK: bool = False
    DATABASE_URL: str = "sqlite+aiosqlite:///./travelmate.db"

    class Config:
        env_file = ".env"

settings = Settings()

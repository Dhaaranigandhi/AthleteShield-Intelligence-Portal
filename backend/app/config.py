import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AthleteShield Intelligence Portal"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "athleteshield-super-secret-key-change-in-production-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # SQLite default, PostgreSQL compatible architecture
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./athleteshield.db")
    
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ]
    
    # ML Engine Default Weights (Total = 1.0)
    WEIGHT_BIOLOGICAL: float = 0.30
    WEIGHT_PERFORMANCE: float = 0.20
    WEIGHT_TESTING_PATTERN: float = 0.15
    WEIGHT_HISTORICAL: float = 0.15
    WEIGHT_NETWORK: float = 0.20

    class Config:
        case_sensitive = True

settings = Settings()

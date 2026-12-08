import json
from pathlib import Path
from typing import Annotated

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

_BACKEND_DIR = Path(__file__).resolve().parents[2]
_ROOT_DIR = Path(__file__).resolve().parents[3]


def normalize_database_url(url: str) -> str:
    """Ensure standard PostgreSQL URLs use the installed psycopg2 driver."""
    if url.startswith("postgres://"):
        return "postgresql+psycopg2://" + url.removeprefix("postgres://")
    if url.startswith("postgresql://"):
        return "postgresql+psycopg2://" + url.removeprefix("postgresql://")
    return url


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    PROJECT_NAME: str = "Task Tracker API"
    API_V1_PREFIX: str = "/api/v1"
    DATABASE_URL: str
    DATABASE_URL_UNPOOLED: str | None = None
    TEST_DATABASE_URL: str | None = None
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    CORS_ORIGINS: Annotated[list[str], NoDecode] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "https://taskmanager12-iota.vercel.app",
    ]

    model_config = SettingsConfigDict(
        env_file=(_BACKEND_DIR / ".env", _ROOT_DIR / ".env.local"),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @field_validator("DATABASE_URL", "DATABASE_URL_UNPOOLED", "TEST_DATABASE_URL", mode="before")
    @classmethod
    def normalize_db_urls(cls, value: str | None) -> str | None:
        """Normalize postgres:// and postgresql:// URLs to use psycopg2."""
        if isinstance(value, str):
            return normalize_database_url(value.strip())
        return value

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        """Accept either a JSON array or comma-separated origin URLs."""
        if isinstance(value, str):
            stripped = value.strip().strip("\"'")
            if not stripped:
                return []
            if stripped.startswith("["):
                origins = json.loads(stripped)
            else:
                origins = stripped.split(",")
        else:
            origins = value
        return [
            normalized
            for origin in origins
            if (normalized := str(origin).strip().strip("\"'").rstrip("/"))
        ]


settings = Settings()

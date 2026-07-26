from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: str = "development"
    api_url: str = "http://localhost:8000"
    mongodb_url: str = "mongodb+srv://talentos:Agnik28@cluster0.hu417.mongodb.net/?appName=Cluster0&tlsAllowInvalidCertificates=true"
    redis_url: str = "redis://localhost:6379/0"
    jwt_secret: str = Field(default="change-me", min_length=8)
    jwt_issuer: str = "resume-screening"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 14
    ai_provider: str = "local"
    openai_api_key: str | None = None
    groq_api_key: str | None = None
    groq_base_url: str = "https://api.groq.com/openai/v1"
    groq_model: str = "openai/gpt-oss-20b"
    groq_timeout_seconds: float = 30
    storage_backend: str = "local"
    local_upload_dir: Path = Path("uploads")
    s3_endpoint_url: str | None = None
    s3_bucket: str | None = None
    s3_access_key_id: str | None = None
    s3_secret_access_key: str | None = None
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()




import os
from pydantic_settings import BaseSettings
from functools import lru_cache

# Absolute path to the .env file, always relative to this config.py file
ENV_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".env")


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/postgres"
    secret_key: str = "change-me-to-a-random-secret-key"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440
    upload_dir: str = "uploads"
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_bucket: str = "assets"
    cors_origins: str = "http://localhost:5173"
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "noreply@example.com"
    frontend_url: str = "http://localhost:5173"
    google_client_id: str = ""

    model_config = {"env_file": ENV_PATH, "extra": "ignore"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
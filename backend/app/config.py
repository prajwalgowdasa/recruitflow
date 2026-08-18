from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_ROOT = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(BACKEND_ROOT.parent / ".env", BACKEND_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "postgresql://screening:screening@localhost:5433/screening"
    jwt_secret: str = "change-me"
    jwt_algorithm: str = "HS256"
    jwt_expire_hours: int = 24
    admin_username: str = "admin"
    admin_password: str = "admin123"
    openai_api_key: str = ""
    use_mock_llm: bool = False
    upload_dir: Path = BACKEND_ROOT / "uploads"
    cors_origins: list[str] = ["http://localhost:3000"]


settings = Settings()
settings.upload_dir.mkdir(parents=True, exist_ok=True)

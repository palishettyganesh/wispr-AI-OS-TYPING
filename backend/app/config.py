from pydantic_settings import BaseSettings, SettingsConfigDict
from pathlib import Path


class Settings(BaseSettings):
    app_name: str = "AI OS API"
    api_prefix: str = "/api/v1"
    mock_mode: bool = True
    frontend_origins: str = "http://localhost:5173"
    model_provider: str = "mock"
    gemini_api_key: str | None = None
    gemini_model: str = ""
    gemini_timeout_seconds: float = 20.0

    model_config = SettingsConfigDict(env_file=Path(__file__).resolve().parents[1] / ".env", extra="ignore")

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origins.split(",") if origin.strip()]


settings = Settings()

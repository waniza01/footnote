from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_ignore_empty=True, extra="ignore")

    llm_provider: Literal["gemini", "claude"] = "gemini"
    llm_timeout_seconds: int = 30
    llm_max_output_tokens: int = 4096

    gemini_api_key: SecretStr | None = None
    gemini_model: str = "gemini-3.5-flash-lite"

    anthropic_api_key: SecretStr | None = None
    claude_model: str = "claude-haiku-5-5"

    questions_per_minute: int = 10
    whole_document_character_limit: int = 60_000
    selected_passage_limit: int = 40


@lru_cache
def get_settings() -> Settings:
    return Settings()

from importlib import import_module

from app.core.config import Settings
from app.llm.base import LanguageModel

PROVIDERS = {
    "gemini": ("app.llm.gemini", "GeminiModel"),
    "claude": ("app.llm.claude", "ClaudeModel"),
}


def create_language_model(settings: Settings) -> LanguageModel:
    module_name, class_name = PROVIDERS[settings.llm_provider]
    provider: type[LanguageModel] = getattr(import_module(module_name), class_name)
    return provider.from_settings(settings)

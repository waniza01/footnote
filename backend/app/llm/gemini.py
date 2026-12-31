from typing import Self

from google import genai
from google.genai import types
from pydantic import BaseModel

from app.core.config import Settings
from app.llm.base import LanguageModel, Prompt, require_key


class GeminiModel(LanguageModel):
    def __init__(self, client: genai.Client, model: str, max_output_tokens: int) -> None:
        self._client = client
        self._model = model
        self._max_output_tokens = max_output_tokens

    @classmethod
    def from_settings(cls, settings: Settings) -> Self:
        client = genai.Client(
            api_key=require_key(settings.gemini_api_key, "GEMINI_API_KEY"),
            http_options=types.HttpOptions(
                timeout=settings.llm_timeout_seconds * 1000,
                retry_options=types.HttpRetryOptions(attempts=1),
            ),
        )
        return cls(client, settings.gemini_model, settings.llm_max_output_tokens)

    async def _request[T: BaseModel](self, prompt: Prompt, response_type: type[T]) -> T:
        interaction = await self._client.aio.interactions.create(
            model=self._model,
            system_instruction=prompt.instructions,
            input=prompt.content,
            store=False,
            generation_config={"temperature": 0, "max_output_tokens": self._max_output_tokens},
            response_format={
                "type": "text",
                "mime_type": "application/json",
                "schema": response_type.model_json_schema(),
            },
        )
        return response_type.model_validate_json(interaction.output_text)

from typing import Self

from anthropic import AsyncAnthropic
from pydantic import BaseModel

from app.core.config import Settings
from app.llm.base import LanguageModel, Prompt, require_key


class ClaudeModel(LanguageModel):
    def __init__(self, client: AsyncAnthropic, model: str, max_output_tokens: int) -> None:
        self._client = client
        self._model = model
        self._max_output_tokens = max_output_tokens

    @classmethod
    def from_settings(cls, settings: Settings) -> Self:
        client = AsyncAnthropic(
            api_key=require_key(settings.anthropic_api_key, "ANTHROPIC_API_KEY"),
            timeout=settings.llm_timeout_seconds,
            max_retries=0,
        )
        return cls(client, settings.claude_model, settings.llm_max_output_tokens)

    async def _request[T: BaseModel](self, prompt: Prompt, response_type: type[T]) -> T:
        response = await self._client.messages.parse(
            model=self._model,
            max_tokens=self._max_output_tokens,
            system=prompt.instructions,
            messages=[{"role": "user", "content": prompt.content}],
            output_config={"effort": "low"},
            output_format=response_type,
        )
        if response.stop_reason != "end_turn" or response.parsed_output is None:
            raise ValueError(f"Claude stopped early: {response.stop_reason}")
        return response.parsed_output

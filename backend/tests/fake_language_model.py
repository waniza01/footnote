from typing import Self

from pydantic import BaseModel

from app.core.config import Settings
from app.llm.base import LanguageModel, Prompt, Reply


class FakeLanguageModel(LanguageModel):
    def __init__(self, reply: BaseModel | Exception) -> None:
        self.reply = reply
        self.prompts: list[Prompt] = []

    @classmethod
    def from_settings(cls, settings: Settings) -> Self:
        raise NotImplementedError

    async def _request(self, prompt: Prompt, response_type: type[Reply]) -> Reply:
        self.prompts.append(prompt)
        if isinstance(self.reply, Exception):
            raise self.reply
        return response_type.model_validate(self.reply.model_dump())

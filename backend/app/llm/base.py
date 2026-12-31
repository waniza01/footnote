import logging
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Self, TypeVar

from pydantic import BaseModel, SecretStr

from app.core.config import Settings
from app.core.errors import (
    AppError,
    QuotaReachedError,
    ServiceNotConfiguredError,
    ServiceUnavailableError,
)

logger = logging.getLogger(__name__)

Reply = TypeVar("Reply", bound=BaseModel)

ERRORS_BY_STATUS: dict[int, type[AppError]] = {
    401: ServiceNotConfiguredError,
    403: ServiceNotConfiguredError,
    429: QuotaReachedError,
}


@dataclass(frozen=True)
class Prompt:
    instructions: str
    content: str


class LanguageModel(ABC):
    @classmethod
    @abstractmethod
    def from_settings(cls, settings: Settings) -> Self: ...

    @abstractmethod
    async def _request(self, prompt: Prompt, response_type: type[Reply]) -> Reply: ...

    async def generate(self, prompt: Prompt, response_type: type[Reply]) -> Reply:
        try:
            return await self._request(prompt, response_type)
        except Exception as error:
            status = getattr(error, "status_code", None)
            logger.exception("%s request failed with status %s", type(self).__name__, status)
            raise ERRORS_BY_STATUS.get(status, ServiceUnavailableError)(str(error)) from error


def require_key(key: SecretStr | None, name: str) -> str:
    if key is None:
        raise ServiceNotConfiguredError(f"{name} is not set")
    return key.get_secret_value()

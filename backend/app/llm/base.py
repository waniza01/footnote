import logging
from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Self

from pydantic import BaseModel, SecretStr

from app.core.config import Settings
from app.core.errors import (
    AppError,
    QuotaReachedError,
    ServiceNotConfiguredError,
    ServiceUnavailableError,
)

logger = logging.getLogger(__name__)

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
    async def _request[T: BaseModel](self, prompt: Prompt, response_type: type[T]) -> T: ...

    async def generate[T: BaseModel](self, prompt: Prompt, response_type: type[T]) -> T:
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

from functools import lru_cache
from typing import Annotated

from fastapi import Depends, Request

from app.core.config import get_settings
from app.llm.factory import create_language_model
from app.services.passage_selector import PassageSelector
from app.services.question_service import QuestionService
from app.services.rate_limiter import RateLimiter


@lru_cache
def get_rate_limiter() -> RateLimiter:
    return RateLimiter(get_settings().questions_per_minute)


@lru_cache
def get_question_service() -> QuestionService:
    settings = get_settings()
    return QuestionService(
        language_model=create_language_model(settings),
        passage_selector=PassageSelector(
            settings.whole_document_character_limit, settings.selected_passage_limit
        ),
    )


def limit_questions(
    request: Request, rate_limiter: Annotated[RateLimiter, Depends(get_rate_limiter)]
) -> None:
    forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    rate_limiter.check(forwarded or (request.client.host if request.client else "unknown"))

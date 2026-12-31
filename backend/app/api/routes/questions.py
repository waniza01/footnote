from typing import Annotated

from fastapi import APIRouter, Depends

from app.api.dependencies import get_question_service, limit_questions
from app.schemas.question import QuestionRequest, QuestionResponse
from app.services.question_service import QuestionService

router = APIRouter(prefix="/questions", tags=["questions"])


@router.post("", dependencies=[Depends(limit_questions)])
async def answer_question(
    request: QuestionRequest,
    service: Annotated[QuestionService, Depends(get_question_service)],
) -> QuestionResponse:
    return await service.answer(request)

from collections.abc import Sequence
from dataclasses import dataclass

from app.llm.answer_prompt import DraftAnswer, build_answer_prompt
from app.llm.base import LanguageModel
from app.schemas.question import Passage, QuestionRequest, QuestionResponse, Source, Statement
from app.services.passage_selector import PassageSelector
from app.services.quote_finder import find_quote, whole_passage


@dataclass(frozen=True)
class QuestionService:
    language_model: LanguageModel
    passage_selector: PassageSelector

    async def answer(self, request: QuestionRequest) -> QuestionResponse:
        passages = self.passage_selector.select(request)
        prompt = build_answer_prompt(request, passages)
        draft = await self.language_model.generate(prompt, DraftAnswer)
        return self._verified_response(draft, passages)

    def _verified_response(
        self, draft: DraftAnswer, passages: Sequence[Passage]
    ) -> QuestionResponse:
        sources: list[Source] = []
        statements: list[Statement] = []
        for statement in draft.statements if draft.found else []:
            source = find_quote(statement.quote, statement.passage, passages)
            if source is None:
                continue
            if source not in sources:
                sources.append(source)
            statements.append(
                Statement(text=statement.text.strip(), source_number=sources.index(source) + 1)
            )
        if not statements:
            return QuestionResponse(
                found=False, closest=whole_passage(draft.closest_passage, passages)
            )
        return QuestionResponse(found=True, statements=statements, sources=sources)

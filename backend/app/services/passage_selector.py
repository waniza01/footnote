from collections.abc import Sequence
from dataclasses import dataclass

from app.schemas.question import Passage, QuestionRequest
from app.services.passage_ranker import rank_passages


@dataclass(frozen=True)
class PassageSelector:
    whole_document_character_limit: int
    selected_passage_limit: int

    def select(self, request: QuestionRequest) -> Sequence[Passage]:
        if self._fits_whole(request.passages):
            return request.passages
        ranked = rank_passages(self._search_text(request), request.passages)
        chosen = self._within_limits(ranked, request.passages)
        return [request.passages[index] for index in sorted(chosen)]

    def _fits_whole(self, passages: Sequence[Passage]) -> bool:
        return sum(len(passage.text) for passage in passages) <= self.whole_document_character_limit

    def _search_text(self, request: QuestionRequest) -> str:
        previous_question = request.history[-1].question if request.history else ""
        return f"{request.question} {previous_question}"

    def _within_limits(self, ranked: list[int], passages: Sequence[Passage]) -> list[int]:
        chosen: list[int] = []
        remaining = self.whole_document_character_limit
        for index in ranked[: self.selected_passage_limit]:
            remaining -= len(passages[index].text)
            if remaining < 0:
                break
            chosen.append(index)
        return chosen

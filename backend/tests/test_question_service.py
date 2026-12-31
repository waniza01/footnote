import asyncio

from app.llm.answer_prompt import DraftAnswer, DraftStatement
from app.schemas.question import PastTurn, QuestionRequest, QuestionResponse
from app.services.passage_selector import PassageSelector
from app.services.question_service import QuestionService
from tests.factories import ask
from tests.fake_language_model import FakeLanguageModel

REAL_QUOTE = "power tools for three days"


def draft(*quotes: str, found: bool = True, closest: int | None = None) -> DraftAnswer:
    statements = [DraftStatement(text=f"About {quote}", quote=quote, passage=2) for quote in quotes]
    return DraftAnswer(found=found, statements=statements, closest_passage=closest)


def answer(
    reply: DraftAnswer, request: QuestionRequest | None = None
) -> tuple[QuestionResponse, FakeLanguageModel]:
    model = FakeLanguageModel(reply)
    service = QuestionService(model, PassageSelector(60_000, 40))
    return asyncio.run(service.answer(request or ask())), model


def test_answers_with_numbered_sources():
    response, _ = answer(draft(REAL_QUOTE, "up to five tools at a time"))
    assert response.found
    assert [statement.source_number for statement in response.statements] == [1, 2]
    assert [source.passage_id for source in response.sources] == ["handbook:1", "handbook:1"]


def test_reuses_the_number_of_a_repeated_source():
    response, _ = answer(draft(REAL_QUOTE, REAL_QUOTE))
    assert [statement.source_number for statement in response.statements] == [1, 1]
    assert len(response.sources) == 1


def test_drops_statements_with_invented_quotes():
    response, _ = answer(draft(REAL_QUOTE, "free delivery on Mondays"))
    assert [statement.text for statement in response.statements] == [f"About {REAL_QUOTE}"]


def test_says_not_found_when_every_quote_is_invented():
    response, _ = answer(draft("free delivery on Mondays"))
    assert not response.found
    assert response.statements == []


def test_says_not_found_and_offers_the_closest_passage():
    response, _ = answer(draft(found=False, closest=3))
    assert not response.found
    assert response.closest is not None
    assert response.closest.passage_id == "handbook:2"


def test_ignores_statements_when_the_model_says_not_found():
    response, _ = answer(draft(REAL_QUOTE, found=False))
    assert not response.found


def test_sends_passages_and_history_to_the_model():
    history = [PastTurn(question="Can I join?", answer="Yes.")]
    _, model = answer(draft(REAL_QUOTE), ask(history=history))
    content = model.prompts[0].content
    assert "[2] (Page 3, Borrowing tools)" in content
    assert "Q: Can I join?\nA: Yes." in content

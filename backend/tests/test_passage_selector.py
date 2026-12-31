from app.schemas.question import Passage, PastTurn
from app.services.passage_selector import PassageSelector
from tests.factories import ask, handbook_passages


def filler(count: int) -> list[Passage]:
    return [
        Passage(id=f"filler:{index}", text=f"General note {index} about the garden and weather.")
        for index in range(count)
    ]


def test_reads_a_small_document_whole():
    request = ask()
    assert PassageSelector(10_000, 1).select(request) == request.passages


def test_picks_the_most_relevant_passages_from_a_large_document():
    passages = [*filler(200), *handbook_passages(), *filler(200)]
    selected = PassageSelector(1_000, 3).select(
        ask("What does membership cost?", passages=passages)
    )
    assert "handbook:0" in [passage.id for passage in selected]


def test_keeps_selected_passages_in_reading_order():
    passages = [*filler(100), *handbook_passages()]
    selected = PassageSelector(2_000, 5).select(ask("borrow or return tools", passages=passages))
    positions = [passages.index(passage) for passage in selected]
    assert positions == sorted(positions)


def test_uses_the_previous_question_for_follow_ups():
    passages = [*filler(200), *handbook_passages()]
    history = [PastTurn(question="What does membership cost?", answer="$30 a year.")]
    selected = PassageSelector(1_000, 2).select(
        ask("And for others?", passages=passages, history=history)
    )
    assert "handbook:0" in [passage.id for passage in selected]


def test_never_goes_over_the_character_limit():
    selected = PassageSelector(300, 40).select(ask(passages=filler(400)))
    assert 0 < sum(len(passage.text) for passage in selected) <= 300


def test_handles_passages_without_words():
    passages = [Passage(id=str(index), text="***") for index in range(50)]
    assert PassageSelector(20, 5).select(ask(passages=passages))

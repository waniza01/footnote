import pytest

from app.schemas.question import Passage
from app.services.quote_finder import find_quote, whole_passage
from tests.factories import handbook_passages


def test_returns_the_exact_position_of_a_quote():
    passages = handbook_passages()
    source = find_quote("power tools for three days", 2, passages)
    assert source is not None
    assert source.passage_id == "handbook:1"
    assert passages[1].text[source.start : source.end] == source.quote


@pytest.mark.parametrize(
    "quote",
    [
        "MEMBERSHIP costs $30 a year",
        "Membership  costs\n$30 a year.",
        "“Membership costs $30 a year…”",
    ],
)
def test_ignores_case_spacing_and_typographic_marks(quote: str):
    source = find_quote(quote, 1, handbook_passages())
    assert source is not None
    assert source.quote == "Membership costs $30 a year."


def test_matches_curly_quotes_in_the_document():
    passages = [Passage(id="a", text="The desk isn’t open on Monday – sorry.")]
    source = find_quote("isn't open on Monday - sorry", 1, passages)
    assert source is not None
    assert source.quote == "isn’t open on Monday – sorry."


@pytest.mark.parametrize("wrong_number", [1, 0, 99, -1])
def test_finds_a_quote_credited_to_the_wrong_passage(wrong_number: int):
    source = find_quote(
        "Collect and return tools at the front desk", wrong_number, handbook_passages()
    )
    assert source is not None
    assert source.passage_id == "handbook:2"


@pytest.mark.parametrize("quote", ["We deliver tools to your door", "", "a", "...", "ship costs"])
def test_rejects_quotes_that_are_not_in_the_document(quote: str):
    assert find_quote(quote, 1, handbook_passages()) is None


@pytest.mark.parametrize("number", [None, 0, 99])
def test_has_no_closest_passage_for_unknown_numbers(number: int | None):
    assert whole_passage(number, handbook_passages()) is None

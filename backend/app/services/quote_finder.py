import re
from collections.abc import Sequence

from app.schemas.question import Passage, Source

SAME_LENGTH_VARIANTS = str.maketrans(
    {"‘": "'", "’": "'", "“": '"', "”": '"', "–": "-", "—": "-", "‑": "-", "\u00a0": " "}
)
EDGE_CHARACTERS = " \t\n.…\"'"
SHORTEST_USEFUL_QUOTE = 4


def find_quote(quote: str, passage_number: int, passages: Sequence[Passage]) -> Source | None:
    pattern = _quote_pattern(quote)
    if pattern is None:
        return None
    for passage in _nearest_first(passage_number, passages):
        if match := pattern.search(passage.text.translate(SAME_LENGTH_VARIANTS)):
            start, end = _include_full_stop(passage.text, *match.span())
            return Source(
                passage_id=passage.id, quote=passage.text[start:end], start=start, end=end
            )
    return None


def whole_passage(passage_number: int | None, passages: Sequence[Passage]) -> Source | None:
    if passage_number is None or not 1 <= passage_number <= len(passages):
        return None
    passage = passages[passage_number - 1]
    return Source(passage_id=passage.id, quote=passage.text, start=0, end=len(passage.text))


def _quote_pattern(quote: str) -> re.Pattern[str] | None:
    cleaned = quote.translate(SAME_LENGTH_VARIANTS).strip(EDGE_CHARACTERS)
    if len(cleaned) < SHORTEST_USEFUL_QUOTE:
        return None
    words = r"\s+".join(re.escape(word) for word in cleaned.split())
    return re.compile(rf"(?<!\w){words}(?!\w)", re.IGNORECASE)


def _nearest_first(passage_number: int, passages: Sequence[Passage]) -> list[Passage]:
    if not 1 <= passage_number <= len(passages):
        return list(passages)
    cited = passages[passage_number - 1]
    return [cited, *(passage for passage in passages if passage is not cited)]


def _include_full_stop(text: str, start: int, end: int) -> tuple[int, int]:
    return start, end + 1 if text[end : end + 1] in {".", "!", "?"} else end

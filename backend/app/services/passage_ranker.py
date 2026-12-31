import math
import re
from collections import Counter
from collections.abc import Sequence

from app.schemas.question import Passage

WORD = re.compile(r"\w+")
SUFFIXES = ("ing", "ies", "ed", "es", "s")
TERM_SATURATION = 1.5
LENGTH_WEIGHT = 0.75


def rank_passages(query: str, passages: Sequence[Passage]) -> list[int]:
    documents = [Counter(_terms(f"{passage.section} {passage.text}")) for passage in passages]
    lengths = [document.total() for document in documents]
    average_length = sum(lengths) / len(lengths) or 1
    frequencies = Counter(term for document in documents for term in document)

    def score(index: int) -> float:
        length_factor = 1 - LENGTH_WEIGHT + LENGTH_WEIGHT * lengths[index] / average_length
        return sum(
            _rarity(frequencies[term], len(documents))
            * count
            * (TERM_SATURATION + 1)
            / (count + TERM_SATURATION * length_factor)
            for term in query_terms
            if (count := documents[index][term])
        )

    query_terms = set(_terms(query))
    scores = [score(index) for index in range(len(documents))]
    return sorted(range(len(documents)), key=lambda index: scores[index], reverse=True)


def _terms(text: str) -> list[str]:
    return [_stem(word) for word in WORD.findall(text.lower())]


def _stem(word: str) -> str:
    for suffix in SUFFIXES:
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            return word.removesuffix(suffix)
    return word


def _rarity(frequency: int, total: int) -> float:
    return math.log(1 + (total - frequency + 0.5) / (frequency + 0.5))

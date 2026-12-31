from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from pydantic.alias_generators import to_camel

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Passage(ApiModel):
    id: Annotated[str, Field(min_length=1, max_length=100)]
    text: Annotated[str, Field(min_length=1, max_length=4_000)]
    section: Annotated[str, Field(max_length=300)] = ""
    location: Annotated[str, Field(max_length=300)] = ""


class PastTurn(ApiModel):
    question: Annotated[str, Field(max_length=1_000)]
    answer: Annotated[str, Field(max_length=8_000)]


class QuestionRequest(ApiModel):
    question: Annotated[Text, Field(max_length=1_000)]
    passages: Annotated[list[Passage], Field(min_length=1, max_length=20_000)]
    history: Annotated[list[PastTurn], Field(max_length=3)] = []


class Source(ApiModel):
    passage_id: str
    quote: str
    start: int
    end: int


class Statement(ApiModel):
    text: str
    source_number: int


class QuestionResponse(ApiModel):
    found: bool
    statements: list[Statement] = []
    sources: list[Source] = []
    closest: Source | None = None

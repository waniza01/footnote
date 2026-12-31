import pytest
from fastapi.testclient import TestClient

from app.api.dependencies import get_question_service, get_rate_limiter
from app.core.config import Settings, get_settings
from app.llm.answer_prompt import DraftAnswer, DraftStatement
from app.main import create_app
from app.services.passage_selector import PassageSelector
from app.services.question_service import QuestionService
from app.services.rate_limiter import RateLimiter
from tests.factories import ask
from tests.fake_language_model import FakeLanguageModel

DRAFT = DraftAnswer(
    found=True,
    statements=[DraftStatement(text="Three days.", quote="power tools for three days", passage=2)],
    closest_passage=None,
)


class RateLimited(Exception):
    status_code = 429


def client_for(reply: DraftAnswer | Exception, limit: int = 10) -> TestClient:
    app = create_app()
    service = QuestionService(FakeLanguageModel(reply), PassageSelector(60_000, 40))
    limiter = RateLimiter(limit)
    app.dependency_overrides[get_question_service] = lambda: service
    app.dependency_overrides[get_rate_limiter] = lambda: limiter
    app.dependency_overrides[get_settings] = lambda: Settings(_env_file=None)
    return TestClient(app)


@pytest.fixture
def body() -> dict[str, object]:
    return ask().model_dump(by_alias=True)


def test_answers_a_question(body: dict[str, object]):
    response = client_for(DRAFT).post("/api/questions", json=body)
    assert response.status_code == 200
    assert response.json() == {
        "found": True,
        "statements": [{"text": "Three days.", "sourceNumber": 1}],
        "sources": [
            {
                "passageId": "handbook:1",
                "quote": "power tools for three days.",
                "start": 83,
                "end": 110,
            }
        ],
        "closest": None,
    }


@pytest.mark.parametrize(
    ("error", "status", "code"),
    [
        (RateLimited(), 429, "quota_reached"),
        (TimeoutError(), 503, "service_unavailable"),
    ],
)
def test_explains_provider_problems(
    body: dict[str, object], error: Exception, status: int, code: str
):
    response = client_for(error).post("/api/questions", json=body)
    assert response.status_code == status
    assert response.json()["code"] == code


def test_limits_each_visitor(body: dict[str, object]):
    client = client_for(DRAFT, limit=1)
    first = client.post("/api/questions", json=body, headers={"x-forwarded-for": "1.1.1.1"})
    second = client.post("/api/questions", json=body, headers={"x-forwarded-for": "1.1.1.1"})
    other = client.post("/api/questions", json=body, headers={"x-forwarded-for": "2.2.2.2"})
    assert [first.status_code, second.status_code, other.status_code] == [200, 429, 200]


@pytest.mark.parametrize(
    "change", [{"question": "   "}, {"passages": []}, {"question": "a" * 1001}]
)
def test_rejects_unusable_questions(body: dict[str, object], change: dict[str, object]):
    response = client_for(DRAFT).post("/api/questions", json={**body, **change})
    assert response.status_code == 422
    assert response.json()["code"] == "invalid_request"


def test_reports_health():
    assert client_for(DRAFT).get("/api/health").json() == {"status": "ok", "provider": "gemini"}

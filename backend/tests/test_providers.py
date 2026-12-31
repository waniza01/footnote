import asyncio
import json
import threading
from collections.abc import Iterator
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest
from pydantic import BaseModel, SecretStr

from app.core.config import Settings
from app.core.errors import (
    AppError,
    QuotaReachedError,
    ServiceNotConfiguredError,
    ServiceUnavailableError,
)
from app.llm.base import Prompt
from app.llm.factory import PROVIDERS, create_language_model


class Reply(BaseModel):
    name: str


class FakeProviderServer(ThreadingHTTPServer):
    status = 200
    text = '{"name": "ok"}'

    def __init__(self) -> None:
        super().__init__(("127.0.0.1", 0), FakeProviderHandler)
        self.requests: list[dict[str, object]] = []


class FakeProviderHandler(BaseHTTPRequestHandler):
    server: FakeProviderServer

    def log_message(self, *_: object) -> None: ...

    def do_POST(self) -> None:
        body = json.loads(self.rfile.read(int(self.headers["content-length"])))
        self.server.requests.append(body)
        payload = json.dumps(self._payload(str(body["model"]))).encode()
        self.send_response(self.server.status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def _payload(self, model: str) -> dict[str, object]:
        content = [{"type": "text", "text": self.server.text}]
        if self.server.status != 200:
            return {"error": {"code": self.server.status, "message": "failed"}}
        if "interactions" in self.path:
            return {
                "id": "1",
                "model": model,
                "status": "completed",
                "created": "2026-01-01T00:00:00Z",
                "updated": "2026-01-01T00:00:00Z",
                "steps": [{"type": "model_output", "content": content}],
            }
        return {
            "id": "1",
            "type": "message",
            "role": "assistant",
            "model": model,
            "content": content,
            "stop_reason": "end_turn",
            "stop_sequence": None,
            "usage": {"input_tokens": 1, "output_tokens": 1},
        }


@pytest.fixture
def server(monkeypatch: pytest.MonkeyPatch) -> Iterator[FakeProviderServer]:
    fake = FakeProviderServer()
    address = f"http://127.0.0.1:{fake.server_port}"
    monkeypatch.setenv("GOOGLE_GEMINI_BASE_URL", address)
    monkeypatch.setenv("ANTHROPIC_BASE_URL", address)
    threading.Thread(target=fake.serve_forever, kwargs={"poll_interval": 0.02}, daemon=True).start()
    yield fake
    fake.shutdown()
    fake.server_close()


def generate(provider: str) -> Reply:
    key = SecretStr("test")
    settings = Settings(
        _env_file=None, llm_provider=provider, gemini_api_key=key, anthropic_api_key=key
    )
    model = create_language_model(settings)
    return asyncio.run(model.generate(Prompt("instructions", "content"), Reply))


@pytest.mark.parametrize("provider", PROVIDERS)
def test_returns_a_typed_reply(server: FakeProviderServer, provider: str):
    assert generate(provider) == Reply(name="ok")


@pytest.mark.parametrize("provider", PROVIDERS)
@pytest.mark.parametrize(
    ("status", "expected"),
    [
        (401, ServiceNotConfiguredError),
        (403, ServiceNotConfiguredError),
        (429, QuotaReachedError),
        (500, ServiceUnavailableError),
    ],
)
def test_translates_errors_without_retrying(
    server: FakeProviderServer, provider: str, status: int, expected: type[AppError]
):
    server.status = status
    with pytest.raises(expected):
        generate(provider)
    assert len(server.requests) == 1


@pytest.mark.parametrize("provider", PROVIDERS)
def test_rejects_replies_with_the_wrong_shape(server: FakeProviderServer, provider: str):
    server.text = '{"name": '
    with pytest.raises(ServiceUnavailableError):
        generate(provider)


def test_asks_gemini_not_to_store_the_document(server: FakeProviderServer):
    generate("gemini")
    assert server.requests[0]["store"] is False


@pytest.mark.parametrize("provider", PROVIDERS)
def test_needs_an_api_key(provider: str):
    with pytest.raises(ServiceNotConfiguredError):
        create_language_model(Settings(_env_file=None, llm_provider=provider))

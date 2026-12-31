from fastapi import APIRouter, FastAPI

from app.api.error_handlers import register_error_handlers
from app.api.routes import health, questions


def create_app() -> FastAPI:
    app = FastAPI(title="Footnote API", docs_url="/api/docs", openapi_url="/api/openapi.json")
    api = APIRouter(prefix="/api")
    api.include_router(health.router)
    api.include_router(questions.router)
    app.include_router(api)
    register_error_handlers(app)
    return app


app = create_app()

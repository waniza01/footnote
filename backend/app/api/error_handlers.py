from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.core.errors import AppError


def _error_response(status_code: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=status_code, content={"code": code, "message": message})


async def handle_app_error(_: Request, error: AppError) -> JSONResponse:
    return _error_response(error.status_code, error.code, error.message)


async def handle_invalid_request(_: Request, __: RequestValidationError) -> JSONResponse:
    return _error_response(
        422, "invalid_request", "That question couldn't be read. Try a shorter one."
    )


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, handle_app_error)
    app.add_exception_handler(RequestValidationError, handle_invalid_request)

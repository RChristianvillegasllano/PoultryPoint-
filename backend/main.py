"""FastAPI entry point for PoultryPoint."""

from os import getenv

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import ValidationError
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from backend.accounts import router as accounts_router
from backend.admin import router as admin_router
from backend.database import get_database_engine
from backend.telemetry import router as telemetry_router
from backend.variables import DEMO_READING, HistoricalReading
from backend.web import WebAppFiles

app = FastAPI(title="PoultryPoint API")
app.include_router(accounts_router)
app.include_router(admin_router)
app.include_router(telemetry_router)


@app.exception_handler(RequestValidationError)
async def validation_error(_request: Request, error: RequestValidationError) -> JSONResponse:
    # Validation errors can contain raw request values, including passwords.
    detail = [
        {key: issue[key] for key in ("loc", "msg", "type")}
        for issue in error.errors()
    ]
    return JSONResponse(status_code=422, content={"detail": detail})


@app.get("/api/health")
@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/health/db")
def database_health() -> dict[str, str]:
    try:
        engine = get_database_engine()
        if engine is None:
            raise HTTPException(status_code=503, detail="PostgreSQL credentials are missing.")

        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except ValidationError as exc:
        raise HTTPException(status_code=503, detail="PostgreSQL settings are invalid.") from exc
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="PostgreSQL connection failed.") from exc

    return {"status": "ok"}


@app.get("/api/demo/reading")
def demo_reading() -> HistoricalReading:
    return DEMO_READING


if web_build_dir := getenv("WEB_BUILD_DIR"):
    app.mount("/", WebAppFiles(directory=web_build_dir, html=True), name="web")

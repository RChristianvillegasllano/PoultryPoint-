"""Receive decoded readings for the first hardware test house."""

from functools import lru_cache
from pathlib import Path
from secrets import compare_digest
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException, Response
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, FiniteFloat, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.engine import Engine
from sqlalchemy.exc import SQLAlchemyError

from backend.accounts import account_engine
from backend.admin import require_admin
from backend.models import TelemetryReading

router = APIRouter(prefix="/api/hardware", tags=["Hardware"])
TEST_HOUSE = "h1"


class HardwareSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).with_name(".env"), env_file_encoding="utf-8",
        extra="ignore", hide_input_in_errors=True,
    )

    hardware_gateway_token: SecretStr = SecretStr("")


@lru_cache(maxsize=1)
def hardware_settings() -> HardwareSettings:
    return HardwareSettings()


class SensorReading(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message_id: UUID
    recorded_at: AwareDatetime
    temperature: FiniteFloat | None = Field(default=None, strict=True)
    humidity: FiniteFloat | None = Field(default=None, strict=True, ge=0, le=100)
    sound: int | None = Field(default=None, strict=True, ge=0, le=100)
    movement: int | None = Field(default=None, strict=True, ge=0, le=100)

    @model_validator(mode="after")
    def require_measurement(self) -> "SensorReading":
        if all(value is None for value in (self.temperature, self.humidity, self.sound, self.movement)):
            raise ValueError("Include at least one sensor measurement.")
        return self


class LatestReading(BaseModel):
    house_id: str
    reading: SensorReading | None


def require_hardware_config() -> str:
    token = hardware_settings().hardware_gateway_token.get_secret_value()
    if len(token) < 32:
        raise HTTPException(status_code=503, detail="The hardware test gateway is not configured.")
    return token


def require_gateway(
    token: Annotated[str, Depends(require_hardware_config)],
    gateway_token: Annotated[str | None, Header(alias="X-Gateway-Token")] = None,
) -> None:
    if gateway_token is None or not compare_digest(gateway_token.encode(), token.encode()):
        raise HTTPException(status_code=401, detail="Invalid gateway token.")


@router.post("/readings", status_code=204, dependencies=[Depends(require_gateway)])
def record_reading(reading: SensorReading, engine: Annotated[Engine, Depends(account_engine)]) -> Response:
    statement = (
        insert(TelemetryReading)
        .values(house_id=TEST_HOUSE, **reading.model_dump())
        .on_conflict_do_nothing(index_elements=[TelemetryReading.message_id])
    )
    try:
        with engine.begin() as connection:
            connection.execute(statement)
    except SQLAlchemyError as error:
        raise HTTPException(status_code=503, detail="Hardware readings are unavailable.") from error
    return Response(status_code=204)


@router.get("/latest", dependencies=[Depends(require_admin), Depends(require_hardware_config)])
def latest_reading(response: Response, engine: Annotated[Engine, Depends(account_engine)]) -> LatestReading:
    statement = (
        select(
            TelemetryReading.message_id, TelemetryReading.recorded_at,
            TelemetryReading.temperature, TelemetryReading.humidity,
            TelemetryReading.sound, TelemetryReading.movement,
        )
        .where(TelemetryReading.house_id == TEST_HOUSE, TelemetryReading.message_id.is_not(None))
        .order_by(TelemetryReading.recorded_at.desc(), TelemetryReading.id.desc())
        .limit(1)
    )
    try:
        with engine.connect() as connection:
            row = connection.execute(statement).mappings().first()
    except SQLAlchemyError as error:
        raise HTTPException(status_code=503, detail="Hardware readings are unavailable.") from error
    response.headers["Cache-Control"] = "no-store"
    return LatestReading(house_id=TEST_HOUSE, reading=SensorReading.model_validate(row) if row else None)

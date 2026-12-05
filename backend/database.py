"""PostgreSQL connection settings and connection pool."""

from functools import lru_cache
from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine, URL


class DatabaseSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).with_name(".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    postgres_host: str = "127.0.0.1"
    postgres_port: int = Field(default=5432, ge=1, le=65535)
    postgres_db: str = "poultrypoint"
    postgres_user: str = "poultrypoint"
    postgres_password: SecretStr = SecretStr("")


@lru_cache(maxsize=1)
def get_database_engine() -> Engine | None:
    settings = DatabaseSettings()
    password = settings.postgres_password.get_secret_value()
    if not password:
        return None

    return create_engine(
        URL.create(
            "postgresql+psycopg",
            username=settings.postgres_user,
            password=password,
            host=settings.postgres_host,
            port=settings.postgres_port,
            database=settings.postgres_db,
        ),
        connect_args={"connect_timeout": 4},
        hide_parameters=True,
        pool_pre_ping=True,
    )

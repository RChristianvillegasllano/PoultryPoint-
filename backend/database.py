"""PostgreSQL connection settings and connection pool."""

from functools import lru_cache
from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine, URL, make_url
from sqlalchemy.exc import ArgumentError


class DatabaseSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).with_name(".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True,
    )

    database_url: SecretStr | None = None
    postgres_host: str = "127.0.0.1"
    postgres_port: int = Field(default=5432, ge=1, le=65535)
    postgres_db: str = "poultrypoint"
    postgres_user: str = "poultrypoint"
    postgres_password: SecretStr = SecretStr("")


    def connection_url(self) -> URL | None:
        if self.database_url:
            try:
                url = make_url(self.database_url.get_secret_value())
            except (ArgumentError, ValueError):
                raise ArgumentError("DATABASE_URL must be a PostgreSQL connection URL.") from None
            if url.drivername not in {"postgres", "postgresql", "postgresql+psycopg"}:
                raise ArgumentError("DATABASE_URL must be a PostgreSQL connection URL.")
            return url.set(drivername="postgresql+psycopg")

        password = self.postgres_password.get_secret_value()
        if not password:
            return None
        return URL.create(
            "postgresql+psycopg",
            username=self.postgres_user,
            password=password,
            host=self.postgres_host,
            port=self.postgres_port,
            database=self.postgres_db,
        )


@lru_cache(maxsize=1)
def get_database_engine() -> Engine | None:
    url = DatabaseSettings().connection_url()
    if url is None:
        return None

    return create_engine(
        url,
        connect_args={"connect_timeout": 4},
        hide_parameters=True,
        pool_pre_ping=True,
    )

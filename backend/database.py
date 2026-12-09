"""PostgreSQL connection settings and connection pool."""

from functools import lru_cache
from ipaddress import ip_address
from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import create_engine, event
from sqlalchemy.engine import Engine, URL, make_url
from sqlalchemy.exc import ArgumentError, OperationalError


class DatabaseSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).with_name(".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True,
    )

    database_url: SecretStr | None = None
    database_migration_url: SecretStr | None = None
    database_require_tls: bool = False
    database_require_restricted_role: bool = False
    postgres_host: str = "127.0.0.1"
    postgres_port: int = Field(default=5432, ge=1, le=65535)
    postgres_db: str = "poultrypoint"
    postgres_user: str = "poultrypoint"
    postgres_password: SecretStr = SecretStr("")


    def connection_url(self, *, migration: bool = False) -> URL | None:
        configured_url = (self.database_migration_url if migration else None) or self.database_url
        if configured_url:
            try:
                url = make_url(configured_url.get_secret_value())
            except (ArgumentError, ValueError):
                raise ArgumentError("The database URL must be a PostgreSQL connection URL.") from None
            if url.drivername not in {"postgres", "postgresql", "postgresql+psycopg"}:
                raise ArgumentError("The database URL must be a PostgreSQL connection URL.")
            return self.secure_url(url.set(drivername="postgresql+psycopg"))

        password = self.postgres_password.get_secret_value()
        if not password:
            return None
        return self.secure_url(URL.create(
            "postgresql+psycopg",
            username=self.postgres_user,
            password=password,
            host=self.postgres_host,
            port=self.postgres_port,
            database=self.postgres_db,
        ))

    def secure_url(self, url: URL) -> URL:
        # libpq accepts query parameters that can override the URL's destination.
        explicit_loopback = (
            bool(url.host)
            and is_loopback(url.host)
            and not {"host", "hostaddr", "service"}.intersection(url.query)
        )
        if explicit_loopback and not self.database_require_tls:
            return url
        if url.query.get("sslmode", "verify-full") != "verify-full":
            raise ArgumentError("Remote PostgreSQL requires sslmode=verify-full.")
        return url.update_query_dict({"sslmode": "verify-full", "gssencmode": "disable"})


def is_loopback(host: str) -> bool:
    try:
        return ip_address(host).is_loopback
    except ValueError:
        return host.lower() == "localhost"


def create_migration_engine() -> Engine | None:
    url = DatabaseSettings().connection_url(migration=True)
    if url is None:
        return None
    return create_engine(url, connect_args={"connect_timeout": 4}, hide_parameters=True)


def require_restricted_role(connection, _record) -> None:
    try:
        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT
                    NOT has_database_privilege(current_database(), 'CREATE, TEMPORARY')
                    AND NOT has_schema_privilege('public', 'CREATE')
                    AND NOT EXISTS (
                        SELECT 1 FROM pg_roles
                        WHERE (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls
                               OR rolname IN ('pg_read_all_data', 'pg_write_all_data', 'pg_read_server_files',
                                              'pg_write_server_files', 'pg_execute_server_program'))
                          AND pg_has_role(oid, 'MEMBER')
                    )
                    AND to_regclass('public.users') IS NOT NULL
                    AND to_regclass('public.account_sessions') IS NOT NULL
                    AND NOT has_column_privilege(to_regclass('public.users'), 'role', 'INSERT, UPDATE')
                    AND NOT has_table_privilege(to_regclass('public.users'), 'DELETE, TRUNCATE')
                    AND NOT EXISTS (
                        SELECT 1 FROM pg_database
                        WHERE datname = current_database() AND pg_has_role(datdba, 'MEMBER')
                    )
                    AND NOT EXISTS (
                        SELECT 1 FROM pg_class
                        WHERE relnamespace = 'public'::regnamespace
                          AND relname IN ('users', 'account_sessions', 'alembic_version', 'telemetry_readings')
                          AND pg_has_role(relowner, 'MEMBER')
                    )
            """)
            allowed, = cursor.fetchone()
    finally:
        connection.rollback()
    if not allowed:
        raise OperationalError(None, None, RuntimeError("PostgreSQL runtime role is too privileged or the schema is missing."))


@lru_cache(maxsize=1)
def get_database_engine() -> Engine | None:
    settings = DatabaseSettings()
    url = settings.connection_url()
    if url is None:
        return None

    engine = create_engine(
        url,
        connect_args={
            "connect_timeout": 4,
            "application_name": "poultrypoint-api",
            "options": "-c statement_timeout=8000 -c lock_timeout=3000 -c idle_in_transaction_session_timeout=15000",
        },
        hide_parameters=True,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=5,
        pool_timeout=4,
    )
    if settings.database_require_restricted_role:
        event.listen(engine, "connect", require_restricted_role)
    return engine

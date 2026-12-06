"""Set the local PoultryPoint login password from backend/.env."""

from getpass import getpass
from sys import exit

from psycopg import Error, connect, sql

from backend.database import DatabaseSettings


def sync_password(settings: DatabaseSettings, admin_password: str) -> None:
    app_password = settings.postgres_password.get_secret_value()
    with connect(
        host=settings.postgres_host,
        port=settings.postgres_port,
        dbname="postgres",
        user="postgres",
        password=admin_password,
        connect_timeout=4,
    ) as admin:
        verifier = admin.pgconn.encrypt_password(
            app_password.encode("utf-8"),
            b"poultrypoint",
            b"scram-sha-256",
        ).decode("ascii")
        admin.execute(
            sql.SQL("ALTER ROLE poultrypoint PASSWORD {}").format(sql.Literal(verifier))
        )

    with connect(
        host=settings.postgres_host,
        port=settings.postgres_port,
        dbname=settings.postgres_db,
        user=settings.postgres_user,
        password=app_password,
        connect_timeout=4,
    ) as application:
        application.execute("SELECT 1")


def main() -> int:
    settings = DatabaseSettings()
    if settings.database_url:
        print("Use the local POSTGRES settings when syncing a local password.")
        return 1
    if settings.postgres_host not in {"127.0.0.1", "localhost", "::1"}:
        print("This command requires a local PostgreSQL host.")
        return 1
    if settings.postgres_user != "poultrypoint" or not settings.postgres_password.get_secret_value():
        print("Set POSTGRES_USER to poultrypoint and fill in POSTGRES_PASSWORD in backend/.env.")
        return 1

    try:
        admin_password = getpass(f"Password for postgres on port {settings.postgres_port}: ")
        sync_password(settings, admin_password)
    except Error as error:
        message = str(error).lower()
        if "database " in message and "does not exist" in message:
            print("The app database is missing. Create it with poultrypoint as the owner.")
        elif "role " in message and "does not exist" in message:
            print("The poultrypoint role is missing on this PostgreSQL instance.")
        elif "password authentication failed" in message:
            print("PostgreSQL rejected the login. Check the admin password and port.")
        else:
            print("PostgreSQL could not sync the password or verify the application login.")
        return 1
    except (EOFError, KeyboardInterrupt):
        print("\nPassword sync cancelled.")
        return 1

    print("Password saved and PoultryPoint database login verified.")
    return 0


if __name__ == "__main__":
    exit(main())

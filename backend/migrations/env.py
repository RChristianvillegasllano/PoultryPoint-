"""Run PostgreSQL migrations with the schema owner's credentials."""

from alembic import context
from sqlalchemy import text

from backend.database import create_migration_engine
from backend.models import Base


if context.is_offline_mode():
    context.configure(dialect_name="postgresql", target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
else:
    engine = create_migration_engine()
    if engine is None:
        raise RuntimeError("Configure DATABASE_MIGRATION_URL or local PostgreSQL credentials before migrating.")
    with engine.begin() as connection:
        # Serialize migrations if several instances start during a deployment.
        connection.execute(text("SELECT pg_advisory_xact_lock(6981958152677714681)"))
        context.configure(connection=connection, target_metadata=Base.metadata)
        with context.begin_transaction():
            context.run_migrations()

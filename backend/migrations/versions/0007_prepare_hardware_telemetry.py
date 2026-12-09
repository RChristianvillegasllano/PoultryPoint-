"""Allow partial sensor readings and deduplicate gateway retries."""

from alembic import op
import sqlalchemy as sa

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None

METRICS = ("temperature", "humidity", "sound", "movement")


def upgrade() -> None:
    op.add_column("telemetry_readings", sa.Column("message_id", sa.Uuid()))
    op.create_unique_constraint("uq_telemetry_message_id", "telemetry_readings", ["message_id"])
    for metric in METRICS:
        op.alter_column("telemetry_readings", metric, nullable=True)
    op.create_check_constraint(
        "ck_telemetry_has_measurement", "telemetry_readings",
        "temperature IS NOT NULL OR humidity IS NOT NULL OR sound IS NOT NULL OR movement IS NOT NULL",
    )


def downgrade() -> None:
    # PostgreSQL rejects this downgrade if any partial readings still exist.
    for metric in METRICS:
        op.alter_column("telemetry_readings", metric, nullable=False)
    op.drop_constraint("ck_telemetry_has_measurement", "telemetry_readings", type_="check")
    op.drop_constraint("uq_telemetry_message_id", "telemetry_readings", type_="unique")
    op.drop_column("telemetry_readings", "message_id")

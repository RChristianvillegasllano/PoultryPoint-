"""Create the telemetry readings table."""

from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "telemetry_readings",
        sa.Column("id", sa.BigInteger(), sa.Identity(), primary_key=True),
        sa.Column("house_id", sa.Text(), nullable=False),
        sa.Column("recorded_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("temperature", sa.Float(), nullable=False),
        sa.Column("humidity", sa.Float(), nullable=False),
        sa.Column("sound", sa.Integer(), nullable=False),
        sa.Column("movement", sa.Integer(), nullable=False),
        sa.CheckConstraint("humidity BETWEEN 0 AND 100", name="ck_telemetry_humidity"),
        sa.CheckConstraint("sound BETWEEN 0 AND 100", name="ck_telemetry_sound"),
        sa.CheckConstraint("movement BETWEEN 0 AND 100", name="ck_telemetry_movement"),
    )
    op.create_index(
        "ix_telemetry_house_recorded_at",
        "telemetry_readings",
        ["house_id", "recorded_at"],
    )


def downgrade() -> None:
    op.drop_table("telemetry_readings")

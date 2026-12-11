"""Store farm address, housing counts, and language preference."""

from alembic import op
import sqlalchemy as sa

revision = "0008"
down_revision = "0007"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("farm_address", sa.String(250)))
    op.add_column("users", sa.Column("preferred_language", sa.String(80)))
    op.add_column("users", sa.Column("house_count", sa.Integer()))
    op.add_column("users", sa.Column("cage_count", sa.Integer()))


def downgrade() -> None:
    for column in ("cage_count", "house_count", "preferred_language", "farm_address"):
        op.drop_column("users", column)

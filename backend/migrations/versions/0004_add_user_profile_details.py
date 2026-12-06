"""Add birthdate, location, and optional farm name to user accounts."""

from alembic import op
import sqlalchemy as sa

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("birthdate", sa.Date(), nullable=True))
    op.add_column("users", sa.Column("location", sa.String(150), nullable=True))
    op.add_column("users", sa.Column("farm_name", sa.String(150), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "farm_name")
    op.drop_column("users", "location")
    op.drop_column("users", "birthdate")

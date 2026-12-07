"""Add session IDs for JWT access tokens."""

from alembic import op
import sqlalchemy as sa

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("account_sessions", sa.Column("session_id", sa.Uuid(), nullable=True))
    op.create_unique_constraint("uq_account_sessions_session_id", "account_sessions", ["session_id"])


def downgrade() -> None:
    # The previous API treats the token hash as an access credential.
    op.execute("DELETE FROM account_sessions WHERE session_id IS NOT NULL")
    op.drop_constraint("uq_account_sessions_session_id", "account_sessions", type_="unique")
    op.drop_column("account_sessions", "session_id")

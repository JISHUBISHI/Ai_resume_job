"""add recruiter review application statuses

Revision ID: 0002_application_review_statuses
Revises: 0001_initial_schema
Create Date: 2026-07-24
"""

from alembic import op

revision = "0002_application_review_statuses"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("ALTER TYPE applicationstatus ADD VALUE IF NOT EXISTS 'needs_review'")
        op.execute("ALTER TYPE applicationstatus ADD VALUE IF NOT EXISTS 'shortlisted'")


def downgrade() -> None:
    # PostgreSQL enum values cannot be removed safely without rebuilding the enum type.
    pass

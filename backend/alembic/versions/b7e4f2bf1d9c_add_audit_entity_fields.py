"""Add entity fields to audit_logs

Revision ID: b7e4f2bf1d9c
Revises: ac19580733ca
Create Date: 2026-05-11 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = 'b7e4f2bf1d9c'
down_revision = 'ac19580733ca'
branch_labels = None
depend_on = None


def upgrade() -> None:
    # Add new columns for audit_logs
    op.add_column('audit_logs', sa.Column('entity_type', sa.String(), nullable=True))
    op.add_column('audit_logs', sa.Column('entity_id', sa.Integer(), nullable=True))
    # Rename user_id to performed_by (SQLite doesn't support direct rename, so we add and drop)
    op.add_column('audit_logs', sa.Column('performed_by', sa.Integer(), nullable=True))


def downgrade() -> None:
    op.drop_column('audit_logs', 'performed_by')
    op.drop_column('audit_logs', 'entity_id')
    op.drop_column('audit_logs', 'entity_type')


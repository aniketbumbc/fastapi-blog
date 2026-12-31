"""add note_type and drawing to blogs

Revision ID: c4a7e19b52d3
Revises: 36894ad1de07
Create Date: 2026-12-31 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = 'c4a7e19b52d3'
down_revision: Union[str, Sequence[str], None] = '36894ad1de07'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # `blogs` was first created by create_all at app startup, not by a migration.
    # Create it here only where it doesn't exist yet; existing tables are untouched.
    op.create_table(
        'blogs',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('slug', sa.String(), nullable=False),
        sa.Column('title', sa.String(), nullable=False),
        sa.Column('subtitle', sa.String(), nullable=True),
        sa.Column('kicker', sa.String(), nullable=True),
        sa.Column('author_name', sa.String(), nullable=False),
        sa.Column('tags', postgresql.ARRAY(sa.String()), nullable=True),
        sa.Column('section_count', sa.Integer(), nullable=False),
        sa.Column('markdown', sa.Text(), nullable=False),
        sa.Column('blocks', postgresql.JSONB(), nullable=False),
        sa.Column('date_posted', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id']),
        sa.PrimaryKeyConstraint('id'),
        if_not_exists=True,
    )
    op.create_index(op.f('ix_blogs_slug'), 'blogs', ['slug'], unique=True, if_not_exists=True)

    # server_default marks every existing post as a markdown note.
    op.add_column(
        'blogs',
        sa.Column('note_type', sa.String(length=20), server_default='markdown', nullable=False),
        if_not_exists=True,
    )
    op.add_column(
        'blogs',
        sa.Column('drawing', postgresql.JSONB(), nullable=True),
        if_not_exists=True,
    )


def downgrade() -> None:
    """Downgrade schema. Deletes saved drawings; keeps the blogs table and its posts."""
    op.drop_column('blogs', 'drawing')
    op.drop_column('blogs', 'note_type')

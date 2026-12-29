"""Add import tracking, audit events and experimental prediction groups."""
from alembic import op
import sqlalchemy as sa

revision = "7f2b6d10"
down_revision = "53dd74295891"
branch_labels = None
depends_on = None

def upgrade():
    op.add_column("predictions", sa.Column("experimental_group", sa.String(20), nullable=True))
    op.create_index("ix_predictions_created_at", "predictions", ["created_at"])
    op.create_index("ix_mortality_year_country", "mortality_statistics", ["year", "country_iso3"])
    op.create_table("data_imports",
        sa.Column("checksum", sa.String(64), primary_key=True),
        sa.Column("source", sa.String(100), nullable=False),
        sa.Column("row_count", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False))
    op.create_table("audit_events",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("event", sa.String(60), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False))

def downgrade():
    op.drop_table("audit_events")
    op.drop_table("data_imports")
    op.drop_index("ix_mortality_year_country", table_name="mortality_statistics")
    op.drop_index("ix_predictions_created_at", table_name="predictions")
    op.drop_column("predictions", "experimental_group")


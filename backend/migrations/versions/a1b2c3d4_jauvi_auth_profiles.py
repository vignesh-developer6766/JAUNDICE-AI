"""Add JAUVI HEALTH auth, RBAC roles, patient/newborn profiles and audit logs."""
from alembic import op
import sqlalchemy as sa

revision = "a1b2c3d4"
down_revision = "7f2b6d10"
branch_labels = None
depends_on = None

DEFAULT_ROLES = [
    ("general_public", "General public awareness user"),
    ("patient", "Adult, child, or parent/guardian account"),
    ("doctor", "Authorized physician reviewer"),
    ("nurse", "Authorized nursing staff"),
    ("researcher", "De-identified aggregate research access only"),
    ("administrator", "Platform administrator"),
]


def upgrade():
    roles_table = op.create_table(
        "roles",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(40), nullable=False, unique=True),
        sa.Column("description", sa.String(200), nullable=False, server_default=""),
    )
    op.create_index("ix_roles_name", "roles", ["name"], unique=True)
    op.bulk_insert(
        roles_table,
        [{"id": idx + 1, "name": name, "description": desc} for idx, (name, desc) in enumerate(DEFAULT_ROLES)],
    )

    op.create_table(
        "user_accounts",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("email", sa.String(255), nullable=False, unique=True),
        sa.Column("full_name", sa.String(160), nullable=False),
        sa.Column("role_name", sa.String(40), sa.ForeignKey("roles.name"), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("supabase_user_id", sa.String(64), nullable=True, unique=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_user_accounts_email", "user_accounts", ["email"], unique=True)

    op.create_table(
        "patient_profiles",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("owner_user_id", sa.String(36), sa.ForeignKey("user_accounts.id"), nullable=False),
        sa.Column("full_name", sa.String(160), nullable=False),
        sa.Column("age_years", sa.Integer(), nullable=False),
        sa.Column("date_of_birth", sa.String(20), nullable=True),
        sa.Column("gender", sa.String(20), nullable=False),
        sa.Column("country", sa.String(100), nullable=False, server_default=""),
        sa.Column("contact_phone", sa.String(40), nullable=False, server_default=""),
        sa.Column("symptoms", sa.Text(), nullable=False, server_default=""),
        sa.Column("medical_history", sa.Text(), nullable=False, server_default=""),
        sa.Column("previous_jaundice", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("liver_disease_history", sa.Text(), nullable=False, server_default=""),
        sa.Column("medications", sa.Text(), nullable=False, server_default=""),
        sa.Column("family_history", sa.Text(), nullable=False, server_default=""),
        sa.Column("consent_given", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_patient_profiles_owner_user_id", "patient_profiles", ["owner_user_id"])

    op.create_table(
        "newborn_profiles",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("guardian_user_id", sa.String(36), sa.ForeignKey("user_accounts.id"), nullable=False),
        sa.Column("baby_identifier", sa.String(80), nullable=False),
        sa.Column("date_of_birth", sa.String(20), nullable=False),
        sa.Column("birth_time", sa.String(16), nullable=False, server_default=""),
        sa.Column("gender", sa.String(20), nullable=False),
        sa.Column("gestational_age_weeks", sa.Float(), nullable=False),
        sa.Column("birth_weight_grams", sa.Integer(), nullable=False),
        sa.Column("current_weight_grams", sa.Integer(), nullable=True),
        sa.Column("mothers_blood_group", sa.String(12), nullable=False, server_default=""),
        sa.Column("medical_history", sa.Text(), nullable=False, server_default=""),
        sa.Column("feeding_info", sa.String(120), nullable=False, server_default=""),
        sa.Column("previous_bilirubin_notes", sa.Text(), nullable=False, server_default=""),
        sa.Column("phototherapy_history", sa.Text(), nullable=False, server_default=""),
        sa.Column("consent_given", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_newborn_profiles_guardian_user_id", "newborn_profiles", ["guardian_user_id"])

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("actor_user_id", sa.String(36), nullable=True),
        sa.Column("actor_role", sa.String(40), nullable=False, server_default="anonymous"),
        sa.Column("action", sa.String(80), nullable=False),
        sa.Column("resource_type", sa.String(60), nullable=False),
        sa.Column("resource_id", sa.String(64), nullable=True),
        sa.Column("outcome", sa.String(30), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_audit_logs_actor_user_id", "audit_logs", ["actor_user_id"])


def downgrade():
    op.drop_index("ix_audit_logs_actor_user_id", table_name="audit_logs")
    op.drop_table("audit_logs")
    op.drop_index("ix_newborn_profiles_guardian_user_id", table_name="newborn_profiles")
    op.drop_table("newborn_profiles")
    op.drop_index("ix_patient_profiles_owner_user_id", table_name="patient_profiles")
    op.drop_table("patient_profiles")
    op.drop_index("ix_user_accounts_email", table_name="user_accounts")
    op.drop_table("user_accounts")
    op.drop_index("ix_roles_name", table_name="roles")
    op.drop_table("roles")

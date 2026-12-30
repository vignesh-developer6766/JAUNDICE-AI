"""JAUVI HEALTH Phase 3 models: RBAC users, patient/newborn profiles, audit logs."""
from datetime import datetime
from uuid import uuid4

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from .models import Base, utc_now

ROLES = (
    'general_public',
    'patient',
    'parent_caregiver',
    'doctor',
    'nurse',
    'researcher',
    'administrator',
)


class Role(Base):
    __tablename__ = 'roles'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    description: Mapped[str] = mapped_column(String(200), default='')


class UserAccount(Base):
    __tablename__ = 'user_accounts'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    full_name: Mapped[str] = mapped_column(String(160))
    role_name: Mapped[str] = mapped_column(ForeignKey('roles.name'))
    password_hash: Mapped[str] = mapped_column(String(255))
    supabase_user_id: Mapped[str | None] = mapped_column(String(64), unique=True, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class PatientProfile(Base):
    __tablename__ = 'patient_profiles'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    owner_user_id: Mapped[str] = mapped_column(ForeignKey('user_accounts.id'), index=True)
    full_name: Mapped[str] = mapped_column(String(160))
    age_years: Mapped[int] = mapped_column(Integer)
    date_of_birth: Mapped[str | None] = mapped_column(String(20), nullable=True)
    gender: Mapped[str] = mapped_column(String(20))
    country: Mapped[str] = mapped_column(String(100), default='')
    contact_phone: Mapped[str] = mapped_column(String(40), default='')
    symptoms: Mapped[str] = mapped_column(Text, default='')
    medical_history: Mapped[str] = mapped_column(Text, default='')
    previous_jaundice: Mapped[bool] = mapped_column(Boolean, default=False)
    liver_disease_history: Mapped[str] = mapped_column(Text, default='')
    medications: Mapped[str] = mapped_column(Text, default='')
    family_history: Mapped[str] = mapped_column(Text, default='')
    consent_given: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class NewbornProfile(Base):
    __tablename__ = 'newborn_profiles'
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid4()))
    guardian_user_id: Mapped[str] = mapped_column(ForeignKey('user_accounts.id'), index=True)
    baby_identifier: Mapped[str] = mapped_column(String(80))
    date_of_birth: Mapped[str] = mapped_column(String(20))
    birth_time: Mapped[str] = mapped_column(String(16), default='')
    gender: Mapped[str] = mapped_column(String(20))
    gestational_age_weeks: Mapped[float] = mapped_column(Float)
    birth_weight_grams: Mapped[int] = mapped_column(Integer)
    current_weight_grams: Mapped[int | None] = mapped_column(Integer, nullable=True)
    mothers_blood_group: Mapped[str] = mapped_column(String(12), default='')
    medical_history: Mapped[str] = mapped_column(Text, default='')
    feeding_info: Mapped[str] = mapped_column(String(120), default='')
    previous_bilirubin_notes: Mapped[str] = mapped_column(Text, default='')
    phototherapy_history: Mapped[str] = mapped_column(Text, default='')
    consent_given: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class AuditLog(Base):
    __tablename__ = 'audit_logs'
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    actor_user_id: Mapped[str | None] = mapped_column(String(36), nullable=True, index=True)
    actor_role: Mapped[str] = mapped_column(String(40), default='anonymous')
    action: Mapped[str] = mapped_column(String(80))
    resource_type: Mapped[str] = mapped_column(String(60))
    resource_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    outcome: Mapped[str] = mapped_column(String(30))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

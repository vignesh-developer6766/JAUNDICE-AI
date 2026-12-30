"""Module 1 (Auth/RBAC) and Module 3 (Patient & Newborn Profiles) routes."""
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select

from ..core.security import create_access_token, hash_password, verify_access_token, verify_password
from ..database import session_scope
from ..database.jauvi_models import AuditLog, NewbornProfile, PatientProfile, ROLES, Role, UserAccount

router = APIRouter(prefix='/api/v1', tags=['jauvi-access-and-profiles'])

SelfAssignableRole = Literal['general_public', 'patient', 'parent_caregiver']
CLINICAL_VIEW_ROLES = ('doctor', 'nurse', 'administrator')


class RegisterRequest(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    email: str = Field(min_length=5, max_length=255)
    full_name: str = Field(min_length=2, max_length=160)
    password: str = Field(min_length=8, max_length=128)
    role: SelfAssignableRole = 'patient'


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=1, max_length=128)


class PatientCreate(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    full_name: str = Field(min_length=2, max_length=160)
    age_years: int = Field(ge=0, le=130)
    date_of_birth: str | None = Field(default=None, max_length=20)
    gender: Literal['Male', 'Female', 'Other', 'Prefer not to say']
    country: str = Field(default='', max_length=100)
    contact_phone: str = Field(default='', max_length=40)
    symptoms: str = Field(default='', max_length=2000)
    medical_history: str = Field(default='', max_length=2000)
    previous_jaundice: bool = False
    liver_disease_history: str = Field(default='', max_length=2000)
    medications: str = Field(default='', max_length=2000)
    family_history: str = Field(default='', max_length=2000)
    consent_given: bool


class NewbornCreate(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    baby_identifier: str = Field(min_length=1, max_length=80)
    date_of_birth: str = Field(min_length=8, max_length=20)
    birth_time: str = Field(default='', max_length=16)
    gender: Literal['Male', 'Female', 'Other']
    gestational_age_weeks: float = Field(ge=22, le=45)
    birth_weight_grams: int = Field(ge=300, le=8000)
    current_weight_grams: int | None = Field(default=None, ge=300, le=12000)
    mothers_blood_group: str = Field(default='', max_length=12)
    medical_history: str = Field(default='', max_length=2000)
    feeding_info: str = Field(default='', max_length=120)
    previous_bilirubin_notes: str = Field(default='', max_length=2000)
    phototherapy_history: str = Field(default='', max_length=2000)
    consent_given: bool


def _ensure_roles(session):
    existing = set(session.scalars(select(Role.name)).all())
    for name in ROLES:
        if name not in existing:
            session.add(Role(name=name, description=f'{name} role'))
    session.flush()


def _audit(session, actor_id: str | None, actor_role: str, action: str, resource_type: str, resource_id: str | None, outcome: str):
    # Never record passwords, tokens, or raw medical values in audit logs.
    session.add(AuditLog(
        actor_user_id=actor_id,
        actor_role=actor_role,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        outcome=outcome,
    ))


def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith('Bearer '):
        raise HTTPException(status_code=401, detail='Authentication required.')
    token = authorization[len('Bearer '):].strip()
    payload = verify_access_token(token)
    if not payload or 'sub' not in payload or 'role' not in payload:
        raise HTTPException(status_code=401, detail='Invalid or expired access token.')
    return {'id': payload['sub'], 'role': payload['role']}


def require_non_researcher_for_pii(user: dict):
    if user['role'] == 'researcher':
        raise HTTPException(status_code=403, detail='Researchers cannot access identifiable patient records.')


@router.post('/auth/register', status_code=201)
def register(payload: RegisterRequest):
    email = payload.email.strip().lower()
    if '@' not in email:
        raise HTTPException(status_code=422, detail='Valid email address is required.')
    with session_scope() as session:
        _ensure_roles(session)
        if session.scalar(select(UserAccount).where(UserAccount.email == email)) is not None:
            raise HTTPException(status_code=409, detail='An account with this email already exists.')
        user = UserAccount(
            email=email,
            full_name=payload.full_name.strip(),
            role_name=payload.role,
            password_hash=hash_password(payload.password),
        )
        session.add(user)
        session.flush()
        _audit(session, user.id, user.role_name, 'auth.register', 'user_account', user.id, 'success')
        token = create_access_token(user.id, user.role_name)
        return {
            'access_token': token,
            'token_type': 'bearer',
            'user': {'id': user.id, 'email': user.email, 'full_name': user.full_name, 'role': user.role_name},
        }


@router.post('/auth/login')
def login(payload: LoginRequest):
    email = payload.email.strip().lower()
    with session_scope() as session:
        user = session.scalar(select(UserAccount).where(UserAccount.email == email))
        if user is None or not user.is_active or not verify_password(payload.password, user.password_hash):
            _audit(session, user.id if user else None, 'anonymous', 'auth.login', 'user_account', None, 'denied')
            raise HTTPException(status_code=401, detail='Invalid email or password.')
        _audit(session, user.id, user.role_name, 'auth.login', 'user_account', user.id, 'success')
        token = create_access_token(user.id, user.role_name)
        return {
            'access_token': token,
            'token_type': 'bearer',
            'user': {'id': user.id, 'email': user.email, 'full_name': user.full_name, 'role': user.role_name},
        }


@router.get('/auth/me')
def me(current_user: dict = Depends(get_current_user)):
    with session_scope() as session:
        user = session.get(UserAccount, current_user['id'])
        if user is None or not user.is_active:
            raise HTTPException(status_code=401, detail='User account not found.')
        return {'id': user.id, 'email': user.email, 'full_name': user.full_name, 'role': user.role_name}


@router.post('/patients', status_code=201)
def create_patient(payload: PatientCreate, current_user: dict = Depends(get_current_user)):
    require_non_researcher_for_pii(current_user)
    if not payload.consent_given:
        raise HTTPException(status_code=422, detail='Explicit consent is required to store a patient profile.')
    with session_scope() as session:
        record = PatientProfile(owner_user_id=current_user['id'], **payload.model_dump())
        session.add(record)
        session.flush()
        _audit(session, current_user['id'], current_user['role'], 'patient.create', 'patient_profile', record.id, 'success')
        return {'id': record.id, 'full_name': record.full_name, 'age_years': record.age_years, 'gender': record.gender}


@router.get('/patients')
def list_patients(current_user: dict = Depends(get_current_user)):
    require_non_researcher_for_pii(current_user)
    with session_scope() as session:
        query = select(PatientProfile).order_by(PatientProfile.created_at.desc())
        if current_user['role'] not in CLINICAL_VIEW_ROLES:
            query = query.where(PatientProfile.owner_user_id == current_user['id'])
        rows = session.scalars(query).all()
        return {
            'items': [
                {
                    'id': row.id,
                    'full_name': row.full_name,
                    'age_years': row.age_years,
                    'gender': row.gender,
                    'country': row.country,
                    'previous_jaundice': row.previous_jaundice,
                    'created_at': row.created_at.isoformat(),
                }
                for row in rows
            ]
        }


@router.post('/newborns', status_code=201)
def create_newborn(payload: NewbornCreate, current_user: dict = Depends(get_current_user)):
    require_non_researcher_for_pii(current_user)
    if not payload.consent_given:
        raise HTTPException(status_code=422, detail='Explicit guardian consent is required to store a newborn profile.')
    with session_scope() as session:
        record = NewbornProfile(guardian_user_id=current_user['id'], **payload.model_dump())
        session.add(record)
        session.flush()
        _audit(session, current_user['id'], current_user['role'], 'newborn.create', 'newborn_profile', record.id, 'success')
        return {
            'id': record.id,
            'baby_identifier': record.baby_identifier,
            'gestational_age_weeks': record.gestational_age_weeks,
            'birth_weight_grams': record.birth_weight_grams,
        }


@router.get('/newborns')
def list_newborns(current_user: dict = Depends(get_current_user)):
    require_non_researcher_for_pii(current_user)
    with session_scope() as session:
        query = select(NewbornProfile).order_by(NewbornProfile.created_at.desc())
        if current_user['role'] not in CLINICAL_VIEW_ROLES:
            query = query.where(NewbornProfile.guardian_user_id == current_user['id'])
        rows = session.scalars(query).all()
        return {
            'items': [
                {
                    'id': row.id,
                    'baby_identifier': row.baby_identifier,
                    'date_of_birth': row.date_of_birth,
                    'gestational_age_weeks': row.gestational_age_weeks,
                    'birth_weight_grams': row.birth_weight_grams,
                    'mothers_blood_group': row.mothers_blood_group,
                    'created_at': row.created_at.isoformat(),
                }
                for row in rows
            ]
        }

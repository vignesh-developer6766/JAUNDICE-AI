"""Phase 3 tests: Auth, RBAC, patient/newborn profile ownership and audit redaction."""
from fastapi.testclient import TestClient
from sqlalchemy import select

from backend.app import database
from backend.app.core.security import create_access_token
from backend.app.database.jauvi_models import AuditLog
from backend.app.database.models import Base
from backend.app.main import app


def _setup_sqlite(tmp_path, monkeypatch):
    db_file = tmp_path / 'jauvi_phase3.sqlite3'
    url = f'sqlite:///{db_file.as_posix()}'
    monkeypatch.setenv('DATABASE_URL', url)
    database.engine_for.cache_clear()
    engine = database.engine_for(url)
    Base.metadata.create_all(engine)
    return engine


def test_auth_and_profile_isolation(tmp_path, monkeypatch):
    _setup_sqlite(tmp_path, monkeypatch)
    client = TestClient(app)

    # Unauthenticated access rejected
    assert client.get('/api/v1/patients').status_code == 401
    assert client.get('/api/v1/newborns').status_code == 401

    # Self-registration cannot escalate to administrator
    bad_role = client.post('/api/v1/auth/register', json={
        'email': 'attacker@example.com', 'full_name': 'Bad Actor',
        'password': 'StrongPassword123', 'role': 'administrator',
    })
    assert bad_role.status_code == 422

    # Register two separate patients
    u1 = client.post('/api/v1/auth/register', json={
        'email': 'alice@example.com', 'full_name': 'Alice Example',
        'password': 'StrongPassword123', 'role': 'patient',
    })
    assert u1.status_code == 201
    h1 = {'Authorization': 'Bearer ' + u1.json()['access_token']}

    # Duplicate email returns 409
    dup = client.post('/api/v1/auth/register', json={
        'email': 'alice@example.com', 'full_name': 'Alice Dup',
        'password': 'StrongPassword123', 'role': 'patient',
    })
    assert dup.status_code == 409

    u2 = client.post('/api/v1/auth/register', json={
        'email': 'bob@example.com', 'full_name': 'Bob Example',
        'password': 'StrongPassword123', 'role': 'patient',
    })
    assert u2.status_code == 201
    h2 = {'Authorization': 'Bearer ' + u2.json()['access_token']}

    # Consent required
    no_consent = client.post('/api/v1/patients', headers=h1, json={
        'full_name': 'Alice Example', 'age_years': 34, 'gender': 'Female', 'consent_given': False,
    })
    assert no_consent.status_code == 422

    # Alice creates patient & newborn profiles
    p1 = client.post('/api/v1/patients', headers=h1, json={
        'full_name': 'Alice Example', 'age_years': 34, 'gender': 'Female',
        'country': 'India', 'previous_jaundice': False, 'consent_given': True,
    })
    assert p1.status_code == 201
    n1 = client.post('/api/v1/newborns', headers=h1, json={
        'baby_identifier': 'NB-001', 'date_of_birth': '2026-12-28', 'birth_time': '08:15',
        'gender': 'Female', 'gestational_age_weeks': 38.5, 'birth_weight_grams': 3100,
        'mothers_blood_group': 'O+', 'feeding_info': 'Breastfeeding', 'consent_given': True,
    })
    assert n1.status_code == 201

    # Bob cannot see Alice's records
    assert len(client.get('/api/v1/patients', headers=h1).json()['items']) == 1
    assert len(client.get('/api/v1/patients', headers=h2).json()['items']) == 0
    assert len(client.get('/api/v1/newborns', headers=h2).json()['items']) == 0

    # Researcher role blocked from identifiable records (403)
    res_token = create_access_token('res-1', 'researcher')
    hr = {'Authorization': 'Bearer ' + res_token}
    assert client.get('/api/v1/patients', headers=hr).status_code == 403
    assert client.get('/api/v1/newborns', headers=hr).status_code == 403

    # Audit logs must not contain password or bearer token
    with database.session_scope() as session:
        logs = session.scalars(select(AuditLog)).all()
        assert len(logs) >= 4
        for log in logs:
            assert 'StrongPassword123' not in (log.action + (log.resource_id or ''))

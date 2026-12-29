import tempfile
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateTable

from backend.app import database, db_repository, population
from backend.app.db_models import Base, ModelMetric, MortalityStatistic
from backend.app.main import app


@pytest.fixture(scope='module')
def local_database():
    directory = database.ROOT / 'backend/data'
    directory.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=directory, prefix='test_') as temp:
        url = 'sqlite:///' + (Path(temp) / 'test.sqlite3').as_posix()
        with pytest.MonkeyPatch.context() as patch:
            patch.setenv('DATABASE_URL', url)
            population.records.cache_clear()
            command.upgrade(Config(str(database.ROOT / 'backend/alembic.ini')), 'head')
            db_repository.seed()
            yield url
            population.records.cache_clear()
            database.engine_for(url).dispose()


def test_migration_seed_and_database_analytics(local_database):
    assert db_repository.seed()['already_imported']
    with database.session_scope() as session:
        assert session.scalar(select(func.count()).select_from(MortalityStatistic)) == 35520
        assert session.scalar(select(func.count()).select_from(ModelMetric)) == 24
    client = TestClient(app)
    result = client.get('/api/v1/analytics/overview', params={'country': 'IND'}).json()
    assert result['summary']['countries_covered'] == 1
    assert result['summary']['age_standardized_rate'] > 0
    assert client.get('/health/database').status_code == 200
    assert client.get('/api/v1/model/metrics').json()['models']['logistic']['accuracy'] > 0


def test_optional_history_round_trip(local_database, monkeypatch):
    import backend.app.main as main
    monkeypatch.setenv('PREDICTION_HISTORY_ENABLED', 'true')
    monkeypatch.setattr(main, 'artifacts_available', lambda: True)
    monkeypatch.setattr(main, 'explain_record', lambda _: {
        'model_version': 'rebuild-v1', 'predicted_class': 'liver patient', 'classification_probability': 0.6,
        'threshold': 0.5, 'base_value': 0.55, 'output_space': 'positive-class probability',
        'contributions': [{'feature': 'age', 'value': 0.05}]})
    client = TestClient(app)
    values = dict(age=40, gender='Female', total_bilirubin=1, direct_bilirubin=0.3,
                  alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7,
                  albumin=4, albumin_globulin_ratio=1.3)
    response = client.post('/api/v1/predictions', json=values)
    assert response.status_code == 200
    prediction_id = response.json()['prediction_id']
    detail = client.get(f'/api/v1/predictions/{prediction_id}')
    assert detail.status_code == 200 and detail.json()['contributions'][0]['feature'] == 'age'
    assert 'age' not in {k for k in detail.json() if k != 'contributions'}
    assert client.get('/api/v1/predictions', params={'limit': 1}).json()['items'][0]['prediction_id'] == prediction_id
    assert client.get('/api/v1/predictions/missing').status_code == 404


def test_models_compile_for_postgresql():
    dialect = postgresql.dialect()
    for table in Base.metadata.sorted_tables:
        assert 'CREATE TABLE' in str(CreateTable(table).compile(dialect=dialect))

def test_real_model_prediction_and_history(local_database, monkeypatch):
    monkeypatch.setenv('PREDICTION_HISTORY_ENABLED', 'true')
    client = TestClient(app)
    health = client.get('/health').json()
    assert health['status'] == 'ok' and health['model_available']
    values = dict(age=40, gender='Female', total_bilirubin=1, direct_bilirubin=0.3,
                  alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7,
                  albumin=4, albumin_globulin_ratio=1.3)
    response = client.post('/api/v1/predictions', json=values)
    assert response.status_code == 200, response.text
    result = response.json()
    assert 0 <= result['classification_probability'] <= 1
    assert len(result['contributions']) == len(values)
    reconstructed = result['base_value'] + sum(c['value'] for c in result['contributions'])
    assert reconstructed == pytest.approx(result['classification_probability'], abs=1e-5)
    detail = client.get('/api/v1/predictions/' + result['prediction_id'])
    assert detail.status_code == 200
    assert {c['feature']: c['value'] for c in detail.json()['contributions']} == {c['feature']: c['value'] for c in result['contributions']}
    page = client.get('/api/v1/predictions', params={'limit': 1}).json()
    assert page['total'] >= 1
    assert page['items'][0]['prediction_id'] == result['prediction_id']
    explanation = client.post('/api/v1/explanations', json=values)
    assert explanation.status_code == 200
    assert explanation.json()['classification_probability'] == pytest.approx(result['classification_probability'])


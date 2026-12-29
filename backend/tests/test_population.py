import pytest
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.population import aggregate

client = TestClient(app)


def test_who_overview_and_filters():
    overall = client.get('/api/v1/analytics/overview').json()
    assert overall['available'] and overall['summary']['countries_covered'] == 185
    assert overall['summary']['age_standardized_rate'] is None
    india = client.get('/api/v1/analytics/overview', params={'country': 'IND', 'year': 2023}).json()
    assert india['summary']['countries_covered'] == 1
    assert india['summary']['age_standardized_rate'] > 0
    assert client.get('/api/v1/analytics/overview', params={'sex': 'invalid'}).status_code == 422


def test_population_series():
    params = {'country': 'IND'}
    assert len(client.get('/api/v1/analytics/trends', params=params).json()['items']) == 8
    assert len(client.get('/api/v1/analytics/age-groups', params=params).json()['items']) == 7
    assert len(client.get('/api/v1/analytics/gender', params=params).json()['items']) == 2
    assert len(client.get('/api/v1/analytics/countries').json()['items']) == 185


def test_aggregation_rejects_mixed_slices():
    rows = [{'year': 2023, 'age_group': 'All ages', 'sex': sex} for sex in ['Male', 'Female']]
    with pytest.raises(ValueError):
        aggregate(rows)

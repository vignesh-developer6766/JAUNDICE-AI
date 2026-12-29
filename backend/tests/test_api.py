from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


def test_health():
    response = client.get('/health').json()
    assert response['status'] == 'ok' and isinstance(response['model_available'], bool)


def test_project_info():
    assert client.get("/").status_code == 200


def test_missing_fields():
    assert client.post("/api/v1/predictions", json={}).status_code == 422


def test_validation_errors_do_not_echo_values():
    response = client.post('/api/v1/predictions', json={'age': 'invalid'})
    assert response.status_code == 422
    assert response.json()['error']['code'] == 'validation_error'
    assert 'invalid' not in response.json()['error']['message']


def test_history_disabled():
    for path in ['/api/v1/predictions', '/api/v1/predictions/example']:
        response = client.get(path)
        assert response.status_code == 503
        assert response.json()['error']['code'] == 'http_503'


def test_unexpected_fields_and_numeric_strings_rejected():
    values = dict(age=40, gender='Female', total_bilirubin=1, direct_bilirubin=0.3,
                  alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7,
                  albumin=4, albumin_globulin_ratio=1.3)
    assert client.post('/api/v1/predictions', json={**values, 'age': '40'}).status_code == 422
    assert client.post('/api/v1/predictions', json={**values, 'extra': 1}).status_code == 422


def test_prediction_service_failure_is_reported(monkeypatch):
    import backend.app.main as main
    monkeypatch.setattr(main, 'artifacts_available', lambda: True)
    def fail(record):
        raise RuntimeError('internal details')
    monkeypatch.setattr(main, 'explain_record', fail)
    values = dict(age=40, gender='Female', total_bilirubin=1, direct_bilirubin=0.3,
                  alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7,
                  albumin=4, albumin_globulin_ratio=1.3)
    response = client.post('/api/v1/predictions', json=values)
    assert response.status_code == 500
    assert 'internal details' not in response.text


def test_nonfinite_numeric_rejected():
    response = client.post('/api/v1/predictions', content='{"age": NaN}',
                           headers={'content-type': 'application/json'})
    assert response.status_code == 422
    assert response.json()['error']['code'] == 'validation_error'


def test_model_unavailable(monkeypatch):
    import backend.app.main as main
    monkeypatch.setattr(main, 'artifacts_available', lambda: False)
    values = dict(age=40, gender="Female", total_bilirubin=1, direct_bilirubin=0.3,
                  alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7,
                  albumin=4, albumin_globulin_ratio=1.3)
    assert client.post("/api/v1/predictions", json=values).status_code == 503


def test_explanations_route(monkeypatch):
    import backend.app.main as main
    monkeypatch.setattr(main, 'artifacts_available', lambda: True)
    monkeypatch.setattr(main, 'explain_record', lambda record: {
        'model_version': 'test', 'classification_probability': 0.6, 'predicted_class': 'liver patient',
        'threshold': 0.5, 'base_value': 0.6, 'output_space': 'positive-class probability', 'contributions': []})
    values = dict(age=40, gender='Female', total_bilirubin=1, direct_bilirubin=0.3,
                  alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7,
                  albumin=4, albumin_globulin_ratio=1.3)
    assert client.post('/api/v1/explanations', json=values).json()['model_version'] == 'test'


def test_population_unavailable(monkeypatch):
    import backend.app.main as main
    def missing():
        raise FileNotFoundError()
    monkeypatch.setattr(main.population, 'records', missing)
    assert client.get('/api/v1/analytics/overview').status_code == 503


def test_model_metrics_missing(monkeypatch, tmp_path):
    import backend.app.main as main
    monkeypatch.setattr(main, 'EVALUATION_REPORT', tmp_path / 'missing.json')
    assert client.get('/api/v1/model/metrics').status_code == 503


def test_model_metrics_available(monkeypatch, tmp_path):
    import backend.app.main as main
    report = tmp_path / 'metrics.json'
    report.write_text('{"model_version": "test", "models": {}}', encoding='utf-8')
    monkeypatch.setattr(main, 'EVALUATION_REPORT', report)
    assert client.get('/api/v1/model/metrics').json()['model_version'] == 'test'

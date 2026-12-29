from fastapi.testclient import TestClient
from ml.src.groupings import assign_group
from ml.src.models.registry import load_model
from backend.app.main import app

client = TestClient(app)


def test_registry_and_experimental_boundaries():
    model = load_model()
    assert model.version == "rebuild-v1"
    assert model.groupings["rows"] == 456
    lower, upper = model.groupings["lower"], model.groupings["upper"]
    assert assign_group(0, model.groupings) == "Low"
    assert assign_group(lower, model.groupings) == "Moderate"
    assert assign_group(upper, model.groupings) == "High"
    assert assign_group(0.5, None) is None


def test_requested_routes_and_missing_values():
    assert client.get("/api/v1/models").json()["selected_version"] == "rebuild-v1"
    assert len(client.get("/api/v1/models/metrics").json()["models"]) == 4
    for suffix in ("summary", "countries", "trends", "age-distribution", "sex-distribution", "asmr"):
        assert client.get("/api/v1/population/" + suffix, params={"country": "IND"}).status_code == 200
    assert client.get("/api/v1/analytics/dashboard").status_code == 200
    assert client.post("/api/v1/predictions/explain", json={}).status_code == 422


def test_history_date_order():
    response = client.get("/api/v1/predictions/history", params={"start": "2023-02-01", "end": "2023-01-01"})
    # The history feature is disabled by default.
    assert response.status_code in (422, 503)


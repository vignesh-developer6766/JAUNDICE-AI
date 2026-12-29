"""Integration test for a dedicated PostgreSQL test database."""
import os
from datetime import date

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import inspect, select, func, text

from backend.app import database, db_repository, population
from backend.app.main import app


@pytest.mark.skipif(not os.environ.get("TEST_POSTGRES_URL"), reason="Dedicated PostgreSQL test URL not supplied")
def test_postgresql_migrations_import_and_prediction(monkeypatch):
    url = os.environ["TEST_POSTGRES_URL"]
    assert url.startswith("postgresql+psycopg://")
    monkeypatch.setenv("DATABASE_URL", url)
    monkeypatch.setenv("PREDICTION_HISTORY_ENABLED", "true")
    population.records.cache_clear()
    command.upgrade(Config(str(database.ROOT / "backend/alembic.ini")), "head")
    db_repository.seed()
    assert db_repository.seed()["already_imported"]
    engine = database.engine_for(url)
    with engine.connect() as connection:
        assert "PostgreSQL" in connection.execute(text("select version()")).scalar_one()
    inspector = inspect(engine)
    assert "ix_predictions_created_at" in {item["name"] for item in inspector.get_indexes("predictions")}
    assert "ix_mortality_year_country" in {item["name"] for item in inspector.get_indexes("mortality_statistics")}
    assert "uq_mortality_slice" in {item["name"] for item in inspector.get_unique_constraints("mortality_statistics")}
    from backend.app.database.models import AuditEvent
    with pytest.raises(RuntimeError):
        with database.session_scope() as session:
            session.add(AuditEvent(event="rollback_test"))
            session.flush()
            raise RuntimeError("Rollback verification")
    with database.session_scope() as session:
        assert session.scalar(select(func.count()).select_from(AuditEvent).where(AuditEvent.event == "rollback_test")) == 0
    client = TestClient(app)
    assert client.get("/health/database").status_code == 200
    assert client.get("/api/v1/population/summary", params={"country": "IND"}).json()["summary"]["countries_covered"] == 1
    values = dict(age=40, gender="Female", total_bilirubin=1, direct_bilirubin=0.3,
        alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7, albumin=4,
        albumin_globulin_ratio=1.3)
    response = client.post("/api/v1/predictions", json=values)
    assert response.status_code == 200, response.text
    result = response.json()
    assert result["experimental_group"] in ("Low", "Moderate", "High")
    assert client.get("/api/v1/predictions/" + result["prediction_id"]).status_code == 200
    day = date.fromisoformat(result["assessed_at"][:10]).isoformat()
    page = client.get("/api/v1/predictions/history", params={"start": day, "end": day}).json()
    assert page["total"] >= 1
    population.records.cache_clear()
    assert engine.pool.checkedout() == 0
    engine.dispose()


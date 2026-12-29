"""Start an isolated local API with persistent synthetic E2E history."""
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
directory = ROOT / "backend/data"
directory.mkdir(parents=True, exist_ok=True)
os.environ["DATABASE_URL"] = "sqlite:///" + (directory / "e2e.sqlite3").as_posix()
os.environ["PREDICTION_HISTORY_ENABLED"] = "true"

from alembic import command
from alembic.config import Config
from backend.app.db_repository import seed
import uvicorn

command.upgrade(Config(str(ROOT / "backend/alembic.ini")), "head")
seed()
uvicorn.run("backend.app.main:app", host="127.0.0.1", port=8765)


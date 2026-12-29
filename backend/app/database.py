"""Database connections for PostgreSQL and local SQLite development."""
import os
from contextlib import contextmanager
from functools import lru_cache
from pathlib import Path

from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session

ROOT = Path(__file__).resolve().parents[2]


def database_url():
    url = os.environ.get('DATABASE_URL')
    if not url:
        return 'sqlite:///' + (ROOT / 'backend/data/jaundice_dev.sqlite3').as_posix()
    if url.startswith('postgres://'):
        return 'postgresql+psycopg://' + url[len('postgres://'):]
    if url.startswith('postgresql://'):
        return 'postgresql+psycopg://' + url[len('postgresql://'):]
    return url


def history_enabled():
    return os.environ.get('PREDICTION_HISTORY_ENABLED', '').lower() == 'true'


def database_configured():
    return bool(os.environ.get('DATABASE_URL'))


@lru_cache(maxsize=4)
def engine_for(url):
    if url.startswith('sqlite:///') and not url.endswith(':memory:'):
        Path(url[len('sqlite:///'):]).parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(url, connect_args={'check_same_thread': False} if url.startswith('sqlite') else {})
    if url.startswith('sqlite'):
        @event.listens_for(engine, 'connect')
        def enable_foreign_keys(connection, _):
            connection.execute('PRAGMA foreign_keys=ON')
    return engine


@contextmanager
def session_scope():
    with Session(engine_for(database_url())) as session:
        try:
            yield session
            session.commit()
        except Exception:
            session.rollback()
            raise

"""Database connections for PostgreSQL and local SQLite development."""
import os
from contextlib import contextmanager
from functools import lru_cache
from pathlib import Path

from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session

from ..core.settings import ROOT, database_url, database_configured, history_enabled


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

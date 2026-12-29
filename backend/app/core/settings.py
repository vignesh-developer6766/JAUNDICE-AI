import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]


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



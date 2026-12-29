"""Application-level assessment metadata."""
from datetime import datetime, timezone


def timestamp_result(result):
    return {**result, "assessed_at": datetime.now(timezone.utc).isoformat()}

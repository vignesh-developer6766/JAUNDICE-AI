"""Load explicitly registered, verified model versions."""
import hashlib
import json
import os
from dataclasses import dataclass
from functools import lru_cache
from importlib.metadata import version as package_version

import joblib
import numpy as np

from ..preprocessing import FEATURES, ROOT

MODEL_ROOT = ROOT / "ml/artifacts/models"
METADATA_ROOT = ROOT / "ml/artifacts/metadata"

@dataclass
class RegisteredModel:
    version: str
    pipeline: object
    background: np.ndarray
    metadata: dict
    groupings: dict | None


def selected_version():
    return os.environ.get("MODEL_VERSION", "rebuild-v1")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


@lru_cache(maxsize=4)
def load_model(model_version=None):
    selected = model_version or selected_version()
    if not selected or any(c not in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-_" for c in selected) or selected in (".", ".."):
        raise ValueError("Invalid model version")
    directory = MODEL_ROOT / selected
    metadata_dir = METADATA_ROOT / selected
    manifest = json.loads((metadata_dir / "registry.json").read_text(encoding="utf-8"))
    metadata = json.loads((directory / "metadata.json").read_text(encoding="utf-8"))
    if manifest["version"] != selected or metadata["version"] != selected:
        raise ValueError("Model version mismatch")
    if manifest["feature_order"] != FEATURES or metadata["feature_order"] != FEATURES:
        raise ValueError("Feature order mismatch")
    for name, expected in metadata["packages"].items():
        if package_version(name) != expected:
            raise ValueError("Model package version mismatch: " + name)
    path = directory / "ensemble.joblib"
    background_path = metadata_dir / "background.npy"
    if digest(path) != manifest["artifact_sha256"]["ensemble"] or digest(background_path) != manifest["background_sha256"]:
        raise ValueError("Model artifact checksum mismatch")
    pipeline = joblib.load(path)
    if list(pipeline.classes_) != [0, 1] or list(pipeline.named_steps["transform"].get_feature_names_out()) != FEATURES:
        raise ValueError("Model class or transformed feature order mismatch")
    background = np.load(background_path, allow_pickle=False)
    if background.ndim != 2 or background.shape[1] != len(FEATURES):
        raise ValueError("Explanation background shape mismatch")
    grouping_path = metadata_dir / "groupings.json"
    groupings = json.loads(grouping_path.read_text(encoding="utf-8")) if grouping_path.exists() else None
    if groupings and groupings["model_version"] != selected:
        raise ValueError("Grouping version mismatch")
    return RegisteredModel(selected, pipeline, background, metadata, groupings)


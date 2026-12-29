"""Register a newly trained version with artifact checksums."""
import argparse
import hashlib
import json
from importlib.metadata import version as package_version

import joblib
import numpy as np
from ml.src.preprocessing import ROOT, FEATURES

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def register(version):
    directory = ROOT / "ml/artifacts/models" / version
    metadata_dir = ROOT / "ml/artifacts/metadata" / version
    metadata = json.loads((directory / "metadata.json").read_text(encoding="utf-8"))
    assert metadata["version"] == version and metadata["feature_order"] == FEATURES
    assert metadata["source_target_mapping"] == {"1": 1, "2": 0}
    assert all(package_version(name) == value for name, value in metadata["packages"].items())
    hashes = {}
    for name in ("logistic", "forest", "xgboost", "ensemble"):
        path = directory / (name + ".joblib")
        model = joblib.load(path)
        assert list(model.classes_) == [0, 1]
        assert list(model.named_steps["transform"].get_feature_names_out()) == FEATURES
        hashes[name] = digest(path)
    background = metadata_dir / "background.npy"
    assert np.load(background, allow_pickle=False).shape[1] == len(FEATURES)
    target = metadata_dir / "registry.json"
    if target.exists():
        raise FileExistsError("Registry already exists")
    target.write_text(json.dumps({"version": version, "feature_order": FEATURES,
        "artifact_sha256": hashes, "background_sha256": digest(background)}, indent=2) + "\n", encoding="utf-8")
    print("Registered", version)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("version")
    register(parser.parse_args().version)


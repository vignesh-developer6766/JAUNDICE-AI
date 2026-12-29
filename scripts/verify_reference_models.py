"""Verify the trusted reference artifacts before copying them into the rebuild."""
import hashlib
import json
from importlib.metadata import version
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

REFERENCE = Path("D:/JAUNDICE-AI")
OUTPUT = Path(__file__).resolve().parents[1] / "docs/model_compatibility.json"
FEATURES = ["age", "total_bilirubin", "direct_bilirubin", "alkaline_phosphatase",
            "alt", "ast", "total_proteins", "albumin", "albumin_globulin_ratio", "gender"]

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    directory = REFERENCE / "ml/models/v1.1"
    metadata = json.loads((directory / "metadata.json").read_text(encoding="utf-8"))
    assert metadata["feature_order"] == FEATURES
    assert metadata["source_target_mapping"] == {"1": 1, "2": 0}
    assert digest(REFERENCE / "ml/data/raw/ilpd.csv") == metadata["dataset_sha256"]
    packages = {name: version(name) for name in metadata["packages"]}
    assert packages == metadata["packages"], (packages, metadata["packages"])
    sample = pd.DataFrame([dict(age=40, total_bilirubin=1, direct_bilirubin=0.3,
        alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7, albumin=4,
        albumin_globulin_ratio=1.3, gender="Female")], columns=FEATURES)
    probabilities, artifacts = {}, {}
    for name in ("logistic", "forest", "xgboost", "ensemble"):
        path = directory / (name + ".joblib")
        pipeline = joblib.load(path)
        assert list(pipeline.classes_) == [0, 1]
        transform = pipeline.named_steps["transform"]
        assert list(transform.get_feature_names_out()) == FEATURES
        assert list(transform.named_transformers_["numeric"].named_steps) == ["impute", "scale"]
        assert type(pipeline.named_steps["sample"]).__name__ == "SMOTENC"
        probabilities[name] = pipeline.predict_proba(sample)
        np.testing.assert_allclose(probabilities[name].sum(axis=1), 1)
        artifacts[name] = digest(path)
    weighted = np.average([probabilities[n] for n in ("logistic", "forest", "xgboost")],
                          axis=0, weights=[0.34, 0.33, 0.33])
    np.testing.assert_allclose(probabilities["ensemble"], weighted, atol=1e-7)
    background = REFERENCE / "ml/models/explain_v1.1/background.npy"
    assert np.load(background, allow_pickle=False).shape == (24, 10)
    report = {"version": metadata["version"], "feature_order": FEATURES,
              "packages": packages, "artifact_sha256": artifacts,
              "background_sha256": digest(background), "checks": [
              "dataset checksum", "package versions", "feature order", "preprocessing steps",
              "class order", "probability range and sum", "weighted ensemble", "background shape"]}
    OUTPUT.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("Reference model compatibility checks passed.")
if __name__ == "__main__":
    main()


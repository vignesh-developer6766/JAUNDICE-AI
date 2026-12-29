"""Write per-model metadata from frozen training and evaluation artifacts."""
import argparse
import hashlib
import json
import joblib

from ml.src.preprocessing import ROOT, load_data, split_data
from ml.src.evaluate import measure


def main(version):
    directory = ROOT / "ml/artifacts/models" / version
    metadata = json.loads((directory / "metadata.json").read_text(encoding="utf-8"))
    evaluation = json.loads((ROOT / "ml/reports" / ("evaluation_" + version) / "metrics.json").read_text(encoding="utf-8"))
    x_train, _, y_train, _ = split_data(load_data(), metadata["seed"])
    cards = {}
    for name, validation in metadata["results"].items():
        artifact = directory / (name + ".joblib")
        model = joblib.load(artifact)
        probabilities = model.predict_proba(x_train)[:, list(model.classes_).index(1)]
        cards[name] = {
            "model_name": name, "version": version, "training_date_utc": metadata["created_utc"],
            "dataset_sha256": metadata["dataset_sha256"], "feature_order": metadata["feature_order"],
            "target_mapping": metadata["source_target_mapping"], "seed": metadata["seed"],
            "packages": metadata["packages"], "configuration": metadata["configuration"],
            "ensemble_weights": metadata["ensemble_weights"],
            "preprocessing": "median imputation, numeric standardization, ordinal gender encoding, training-only SMOTENC",
            "artifact_sha256": hashlib.sha256(artifact.read_bytes()).hexdigest(),
            "training_metrics_in_sample": measure(y_train, probabilities, metadata["threshold"]),
            "validation_cross_validation": validation,
            "held_out_metrics": evaluation["models"][name],
        }
    target = ROOT / "ml/artifacts/metadata" / version / "model_cards.json"
    if target.exists():
        raise FileExistsError("Preserve the existing model cards")
    target.write_text(json.dumps(cards, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--version", default="rebuild-v1")
    main(parser.parse_args().version)


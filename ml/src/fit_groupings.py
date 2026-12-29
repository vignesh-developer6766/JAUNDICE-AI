"""Fit experimental group boundaries on out-of-fold training predictions only."""
import json
import hashlib
import numpy as np
from sklearn.model_selection import StratifiedKFold, cross_val_predict

from .preprocessing import ROOT, SEED, load_data, make_pipeline, split_data
from .train import model_set


def main(version='rebuild-v1'):
    x_train, _, y_train, _ = split_data(load_data())
    folds = StratifiedKFold(5, shuffle=True, random_state=SEED)
    pipeline = make_pipeline(model_set()["ensemble"])
    probabilities = cross_val_predict(pipeline, x_train, y_train, cv=folds,
                                      method="predict_proba", n_jobs=1)[:, 1]
    lower, upper = np.quantile(probabilities, [1/3, 2/3])
    if not 0 <= lower < upper <= 1:
        raise ValueError("Cannot derive distinct grouping boundaries")
    path = ROOT / "ml/artifacts/metadata" / version / "groupings.json"
    if path.exists():
        raise FileExistsError("Preserve the existing grouping configuration")
    report = {"model_version": version, "method": "five-fold training out-of-fold probability tertiles",
              "folds": 5, "seed": SEED, "rows": len(x_train), "lower": float(lower),
              "upper": float(upper), "interpretation": "Experimental model grouping only",
              "dataset_sha256": hashlib.sha256((ROOT / "data/ilpd/raw/ilpd.csv").read_bytes()).hexdigest()}
    path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print("Experimental boundaries written from training-only cross-validation.")

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--version", default="rebuild-v1")
    main(parser.parse_args().version)


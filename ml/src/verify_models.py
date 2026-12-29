"""Verify locally generated Phase 7 artifacts on training inputs only."""
import json

import joblib
import numpy as np

from .preprocessing import ROOT, load_data, split_data
from .train import WEIGHTS


def main():
    directory = ROOT / 'ml/artifacts/models/v1.1'
    metadata = json.loads((directory / 'metadata.json').read_text(encoding='utf-8'))
    x_train, _, _, _ = split_data(load_data())
    sample = x_train.iloc[:10]
    for name in ['logistic', 'forest', 'xgboost', 'ensemble']:
        pipeline = joblib.load(directory / metadata['results'][name]['artifact'])
        probabilities = pipeline.predict_proba(sample)
        assert probabilities.shape == (len(sample), 2)
        np.testing.assert_allclose(probabilities.sum(axis=1), 1, atol=1e-6)
        if name == 'ensemble':
            transformed = pipeline.named_steps['transform'].transform(sample)
            members = pipeline.named_steps['model'].estimators_
            expected = np.average([member.predict_proba(transformed) for member in members],
                                  axis=0, weights=WEIGHTS)
            np.testing.assert_allclose(probabilities, expected, atol=1e-7)
    print('Four artifacts loaded. Probability and weighted-voting checks passed.')


if __name__ == '__main__':
    main()


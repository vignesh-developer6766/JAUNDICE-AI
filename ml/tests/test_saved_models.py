import joblib
import numpy as np
import pytest

from ml.src.preprocessing import ROOT, load_data, split_data
from ml.src.train import WEIGHTS


@pytest.mark.skipif(not (ROOT / 'ml/artifacts/models/v1.1/ensemble.joblib').is_file(),
                    reason='Trained v1.1 artifacts are not available')
def test_saved_ensemble_matches_weighted_members():
    _, sample, _, _ = split_data(load_data())
    sample = sample.iloc[:5]
    directory = ROOT / 'ml/artifacts/models/v1.1'
    members = [joblib.load(directory / (name + '.joblib')).predict_proba(sample)
               for name in ['logistic', 'forest', 'xgboost']]
    ensemble = joblib.load(directory / 'ensemble.joblib').predict_proba(sample)
    np.testing.assert_allclose(ensemble, np.average(members, axis=0, weights=WEIGHTS), atol=1e-7)
    np.testing.assert_allclose(ensemble.sum(axis=1), 1)


import numpy as np
from sklearn.ensemble import VotingClassifier

from ml.src.train import WEIGHTS, classify, model_set


def test_model_configuration():
    models = model_set()
    assert set(models) == {'logistic', 'forest', 'xgboost', 'ensemble'}
    assert isinstance(models['ensemble'], VotingClassifier)
    assert np.isclose(sum(WEIGHTS), 1)
    assert models['ensemble'].weights == WEIGHTS
    assert models['logistic'].C == 10
    assert models['forest'].n_estimators == 200
    assert models['xgboost'].n_estimators == 300


def test_threshold():
    np.testing.assert_array_equal(classify([0.2, 0.5, 0.9]), [0, 1, 1])
    np.testing.assert_array_equal(classify([0.2, 0.5, 0.9], 0.8), [0, 0, 1])

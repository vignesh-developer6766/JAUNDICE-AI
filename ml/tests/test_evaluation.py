import numpy as np
import pytest

from ml.src.evaluate import measure


def test_metrics_and_confusion_order():
    # Synthetic values exercise metric calculations only.
    result = measure([0, 0, 1, 1], np.array([0.1, 0.7, 0.6, 0.9]), 0.5)
    assert result['confusion_matrix'] == [[1, 1], [0, 2]]
    assert result['accuracy'] == 0.75
    assert result['recall'] == 1
    assert result['roc_auc'] == 0.75


def test_threshold_validation():
    with pytest.raises(ValueError):
        measure([0, 1], np.array([0.2, 0.8]), 1.1)

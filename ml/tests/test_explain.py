import pytest

from ml.src.explain import artifacts_available, explain_record


@pytest.mark.skipif(not artifacts_available(), reason='Local SHAP artifacts are not generated')
def test_probability_additivity():
    # Synthetic input for a software check, with no clinical interpretation.
    record = dict(age=40, gender='Female', total_bilirubin=1, direct_bilirubin=0.3,
                  alkaline_phosphatase=100, alt=25, ast=24, total_proteins=7,
                  albumin=4, albumin_globulin_ratio=1.3)
    result = explain_record(record)
    reconstructed = result['base_value'] + sum(item['value'] for item in result['contributions'])
    assert reconstructed == pytest.approx(result['classification_probability'], abs=1e-6)
    assert len(result['contributions']) == 10

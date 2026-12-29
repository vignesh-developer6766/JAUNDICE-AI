import numpy as np
import pytest

from ml.src.preprocessing import FEATURES, NUMERIC, load_data, make_pipeline, split_data
from sklearn.dummy import DummyClassifier


@pytest.mark.parametrize('row', [
    '40,Unknown,1,0.2,100,20,22,7,4,1,1',
    '40,Male,1,0.2,100,20,22,7,4,1,3',
    '40,Male,-1,0.2,100,20,22,7,4,1,1',
    '40,Male,inf,0.2,100,20,22,7,4,1,1',
    '40,Male,1',
])
def test_invalid_source_rows(tmp_path, row):
    source = tmp_path / 'source.csv'
    source.write_text(row + '\n', encoding='utf-8')
    with pytest.raises(ValueError):
        load_data(source)


def test_duplicates_missing_values_and_feature_order(tmp_path):
    source = tmp_path / 'source.csv'
    row = '40,Male,1,0.2,100,20,22,7,4,,1'
    source.write_text(row + '\n' + row + '\n' + '41,Female,1,0.2,100,20,22,7,4,1.2,2\n', encoding='utf-8')
    data = load_data(source)
    assert len(data) == 2 and data.loc[0, 'target'] == 1
    x = data[FEATURES]
    pipeline = make_pipeline(DummyClassifier(strategy='prior'))
    transformed = pipeline.named_steps['transform'].fit_transform(x)
    assert np.isfinite(transformed).all()
    assert len(NUMERIC) + 1 == transformed.shape[1]

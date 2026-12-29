import numpy as np
from sklearn.dummy import DummyClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score

from ml.src.preprocessing import NUMERIC, load_data, make_pipeline, split_data


def test_real_data_split_is_reproducible():
    data = load_data()
    x_train, x_test, y_train, y_test = split_data(data)
    assert len(data) == 570
    assert len(x_train) == 456 and len(x_test) == 114
    assert set(x_train.index).isdisjoint(x_test.index)
    assert set(y_train.unique()) == {0, 1}
    assert x_test.index.equals(split_data(data)[1].index)


def test_pipeline_fits_only_training_and_predicts_without_sampling():
    x_train, x_test, y_train, _ = split_data(load_data())
    pipeline = make_pipeline(DummyClassifier(strategy='prior'))
    pipeline.fit(x_train, y_train)
    imputer = pipeline.named_steps['transform'].named_transformers_['numeric'].named_steps['impute']
    np.testing.assert_allclose(imputer.statistics_, x_train[NUMERIC].median().to_numpy())
    probabilities = pipeline.predict_proba(x_test)
    assert probabilities.shape == (114, 2)
    np.testing.assert_allclose(probabilities.sum(axis=1), 1)


def test_cross_validation_pipeline():
    x_train, _, y_train, _ = split_data(load_data())
    scores = cross_val_score(make_pipeline(DummyClassifier(strategy='prior')), x_train, y_train,
                             cv=StratifiedKFold(5, shuffle=True, random_state=42), scoring='roc_auc')
    assert len(scores) == 5 and np.isfinite(scores).all()


def test_categorical_sampling_preserves_gender_codes():
    x_train, _, y_train, _ = split_data(load_data())
    pipeline = make_pipeline(DummyClassifier(strategy='prior'))
    transformed = pipeline.named_steps['transform'].fit_transform(x_train)
    sampled, labels = pipeline.named_steps['sample'].fit_resample(transformed, y_train)
    assert set(np.unique(sampled[:, -1])).issubset({0, 1})
    assert np.sum(labels == 0) == np.sum(labels == 1)

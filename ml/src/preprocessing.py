"""Reproducible ILPD splits and training-only preprocessing."""
from pathlib import Path

import numpy as np
import pandas as pd
from imblearn.over_sampling import SMOTENC
from imblearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline as SkPipeline
from sklearn.preprocessing import OrdinalEncoder, StandardScaler

ROOT = Path(__file__).resolve().parents[2]
COLUMNS = ['age', 'gender', 'total_bilirubin', 'direct_bilirubin',
           'alkaline_phosphatase', 'alt', 'ast', 'total_proteins', 'albumin',
           'albumin_globulin_ratio', 'target']
NUMERIC = [column for column in COLUMNS if column not in ('gender', 'target')]
FEATURES = NUMERIC + ['gender']
SEED = 42


def load_data(path=ROOT / 'data/ilpd/raw/ilpd.csv'):
    """Validate and deduplicate before mapping the source target to 0/1."""
    frame = pd.read_csv(path, header=None)
    if frame.shape[1] != len(COLUMNS):
        raise ValueError('Expected 11 columns in the headerless ILPD CSV')
    frame.columns = COLUMNS
    for column in NUMERIC + ['target']:
        frame[column] = pd.to_numeric(frame[column], errors='raise')
        values = frame[column].dropna().to_numpy()
        if not np.isfinite(values).all() or (values < 0).any():
            raise ValueError(f'Invalid numeric values in {column}')
    if not frame['gender'].isin(['Male', 'Female']).all():
        raise ValueError('Invalid or missing gender')
    if not frame['target'].isin([1, 2]).all():
        raise ValueError('Invalid or missing target')
    frame = frame.drop_duplicates().reset_index(drop=True)
    frame['target'] = frame['target'].map({1: 1, 2: 0}).astype(int)
    return frame


def split_data(frame, seed=SEED):
    return train_test_split(frame[FEATURES], frame['target'], test_size=0.2,
                            random_state=seed, stratify=frame['target'])


def make_pipeline(estimator, seed=SEED):
    """Fit transformations and categorical-aware SMOTE only on training folds.

    Pass the returned pipeline to cross-validation or fit it on training data.
    Prediction skips the sampler automatically.
    """
    numeric = SkPipeline([('impute', SimpleImputer(strategy='median')),
                          ('scale', StandardScaler())])
    categorical = OrdinalEncoder(categories=[['Female', 'Male']],
                                 handle_unknown='error')
    transform = ColumnTransformer([('numeric', numeric, NUMERIC),
                                   ('gender', categorical, ['gender'])],
                                  verbose_feature_names_out=False)
    return Pipeline([('transform', transform),
                     ('sample', SMOTENC(categorical_features=[len(NUMERIC)], random_state=seed)),
                     ('model', estimator)])


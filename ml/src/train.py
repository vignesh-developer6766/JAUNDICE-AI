"""Train the Phase 7 models using only the training partition."""
import argparse
import hashlib
import json
import platform
from datetime import datetime, timezone
from importlib.metadata import version
from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from xgboost import XGBClassifier

from .preprocessing import ROOT, NUMERIC, SEED, load_data, make_pipeline, split_data

WEIGHTS = [0.34, 0.33, 0.33]
THRESHOLD = 0.5


def estimators():
    return [
        ('logistic', LogisticRegression(C=10, max_iter=2000, random_state=SEED)),
        ('forest', RandomForestClassifier(n_estimators=200, max_depth=4,
                                          random_state=SEED, n_jobs=1)),
        ('xgboost', XGBClassifier(n_estimators=300, max_depth=5, learning_rate=0.05,
                                  random_state=SEED, n_jobs=1, eval_metric='logloss',
                                  tree_method='hist')),
    ]


def model_set():
    members = estimators()
    if not np.isclose(sum(WEIGHTS), 1):
        raise ValueError('Voting weights must sum to one')
    ensemble = VotingClassifier(estimators=estimators(), voting='soft',
                                weights=WEIGHTS, n_jobs=1)
    return {**dict(members), 'ensemble': ensemble}


def classify(probabilities, threshold=THRESHOLD):
    """Convert positive-class probabilities to labels using a configured cutoff."""
    if not 0 <= threshold <= 1:
        raise ValueError('Threshold must be between 0 and 1')
    return (np.asarray(probabilities) >= threshold).astype(int)


def train(output, threshold=THRESHOLD):
    classify([], threshold)
    output = Path(output)
    if output.exists() and any(output.iterdir()):
        raise FileExistsError(f'{output} is not empty. Choose a new output directory.')
    output.mkdir(parents=True, exist_ok=True)
    x_train, _, y_train, _ = split_data(load_data())
    folds = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    results = {}
    for name, estimator in model_set().items():
        pipeline = make_pipeline(estimator)
        scores = cross_val_score(pipeline, x_train, y_train, cv=folds,
                                 scoring='roc_auc', error_score='raise', n_jobs=1)
        pipeline.fit(x_train, y_train)
        artifact = output / f'{name}.joblib'
        joblib.dump(pipeline, artifact)
        restored = joblib.load(artifact)
        np.testing.assert_allclose(restored.predict_proba(x_train.iloc[:5]),
                                   pipeline.predict_proba(x_train.iloc[:5]))
        results[name] = {'fold_roc_auc': scores.tolist(), 'mean_roc_auc': float(scores.mean()),
                         'std_roc_auc': float(scores.std()), 'artifact': artifact.name}
        print(f'{name}: training CV ROC-AUC {scores.mean():.4f}', flush=True)
    packages = ['numpy', 'scipy', 'pandas', 'scikit-learn', 'imbalanced-learn', 'xgboost', 'joblib']
    metadata = {
        'version': output.name, 'created_utc': datetime.now(timezone.utc).isoformat(),
        'python': platform.python_version(), 'packages': {p: version(p) for p in packages},
        'dataset_sha256': hashlib.sha256((ROOT / 'data/ilpd/raw/ilpd.csv').read_bytes()).hexdigest(),
        'seed': SEED, 'training_rows': len(x_train), 'test_fraction': 0.2,
        'positive_class': 'liver patient', 'source_target_mapping': {'1': 1, '2': 0},
        'feature_order': NUMERIC + ['gender'], 'threshold': threshold,
        'ensemble_weights': dict(zip(['logistic', 'forest', 'xgboost'], WEIGHTS)),
        'configuration': {'logistic': {'C': 10, 'max_iter': 2000},
                          'forest': {'n_estimators': 200, 'max_depth': 4},
                          'xgboost': {'n_estimators': 300, 'max_depth': 5, 'learning_rate': 0.05}},
        'validation': '5-fold stratified training-only ROC-AUC', 'results': results,
        'held_out_test_evaluated': False,
    }
    (output / 'metadata.json').write_text(json.dumps(metadata, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'ml/artifacts/models/v1.1')
    parser.add_argument('--threshold', type=float, default=THRESHOLD)
    args = parser.parse_args()
    train(args.output, args.threshold)



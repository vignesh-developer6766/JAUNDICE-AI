"""Evaluate frozen Phase 7 artifacts on the held-out partition."""
import argparse
import hashlib
import json
from pathlib import Path

import joblib
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.metrics import (accuracy_score, average_precision_score, classification_report,
                             confusion_matrix, f1_score, precision_recall_curve,
                             precision_score, recall_score, roc_auc_score, roc_curve)

from .preprocessing import ROOT, load_data, split_data
from .train import classify

NAMES = {'logistic': 'Logistic Regression', 'forest': 'Random Forest',
         'xgboost': 'XGBoost', 'ensemble': 'Weighted Ensemble'}

# Values transcribed from the supplied brief. The PDF has not been reviewed.
PAPER = {'logistic': [0.7281, 0.9310, 0.6667, 0.7770, 0.81],
         'forest': [0.7018, 0.8730, 0.6790, 0.7639, 0.82],
         'xgboost': [0.7018, 0.7527, 0.8642, 0.8046, 0.74],
         'ensemble': [0.7544, 0.8533, 0.7901, 0.8205, 0.80]}
METRICS = ['accuracy', 'precision', 'recall', 'f1', 'roc_auc']


def measure(y, probabilities, threshold):
    labels = classify(probabilities, threshold)
    return {
        'accuracy': float(accuracy_score(y, labels)),
        'precision': float(precision_score(y, labels, zero_division=0)),
        'recall': float(recall_score(y, labels, zero_division=0)),
        'f1': float(f1_score(y, labels, zero_division=0)),
        'roc_auc': float(roc_auc_score(y, probabilities)),
        'average_precision': float(average_precision_score(y, probabilities)),
        'confusion_matrix': confusion_matrix(y, labels, labels=[0, 1]).tolist(),
        'classification_report': classification_report(y, labels, labels=[0, 1],
            target_names=['non-patient', 'liver patient'], output_dict=True, zero_division=0),
    }


def evaluate(models, output):
    models, output = Path(models), Path(output)
    if output.exists() and any(output.iterdir()):
        raise FileExistsError(f'{output} is not empty. Choose a new report directory.')
    metadata = json.loads((models / 'metadata.json').read_text(encoding='utf-8'))
    digest = hashlib.sha256((ROOT / 'data/ilpd/raw/ilpd.csv').read_bytes()).hexdigest()
    if digest != metadata['dataset_sha256']:
        raise ValueError('Dataset checksum does not match training metadata')
    _, x_test, _, y_test = split_data(load_data(), metadata['seed'])
    threshold = metadata['threshold']
    output.mkdir(parents=True, exist_ok=True)
    results, curves, comparison = {}, {}, []
    for name, display in NAMES.items():
        pipeline = joblib.load(models / metadata['results'][name]['artifact'])
        classes = list(pipeline.classes_)
        probabilities = pipeline.predict_proba(x_test)[:, classes.index(1)]
        metrics = measure(y_test, probabilities, threshold)
        results[name] = metrics
        curves[name] = (roc_curve(y_test, probabilities), precision_recall_curve(y_test, probabilities))
        for metric, reference in zip(METRICS, PAPER[name]):
            comparison.append({'model': display, 'metric': metric, 'measured': metrics[metric],
                               'brief_reported': reference, 'difference': metrics[metric] - reference})
    report = {'model_version': metadata['version'], 'dataset_sha256': digest,
              'test_rows': len(y_test), 'threshold': threshold, 'positive_class': 'liver patient',
              'confusion_matrix_order': ['non-patient', 'liver patient'],
              'paper_reference_status': 'Supplied brief only; paper and evaluation protocol unverified',
              'models': results}
    (output / 'metrics.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    pd.DataFrame(comparison).to_csv(output / 'paper_comparison.csv', index=False)
    sns.set_theme(style='whitegrid')
    fig, ax = plt.subplots(figsize=(7, 5))
    for name, (roc, _) in curves.items():
        ax.plot(roc[0], roc[1], label=f"{NAMES[name]} ({results[name]['roc_auc']:.3f})")
    ax.plot([0, 1], [0, 1], '--', color='gray')
    ax.set(xlabel='False positive rate', ylabel='True positive rate', title='Held-out ROC curves')
    ax.legend(); fig.tight_layout(); fig.savefig(output / 'roc_curves.png', dpi=150); plt.close(fig)
    fig, ax = plt.subplots(figsize=(7, 5))
    for name, (_, pr) in curves.items():
        ax.plot(pr[1], pr[0], label=f"{NAMES[name]} (AP {results[name]['average_precision']:.3f})")
    ax.set(xlabel='Recall', ylabel='Precision', title='Held-out precision-recall curves')
    ax.legend(); fig.tight_layout(); fig.savefig(output / 'precision_recall_curves.png', dpi=150); plt.close(fig)
    fig, axes = plt.subplots(2, 2, figsize=(9, 8))
    for (name, display), ax in zip(NAMES.items(), axes.flat):
        sns.heatmap(results[name]['confusion_matrix'], annot=True, fmt='d', cmap='Blues', cbar=False,
                    xticklabels=['Non-patient', 'Liver patient'], yticklabels=['Non-patient', 'Liver patient'], ax=ax)
        ax.set(title=display, xlabel='Predicted', ylabel='Actual')
    fig.tight_layout(); fig.savefig(output / 'confusion_matrices.png', dpi=150); plt.close(fig)
    frame = pd.DataFrame({NAMES[name]: {metric: results[name][metric] for metric in METRICS}
                          for name in NAMES}).T
    fig, ax = plt.subplots(figsize=(10, 5))
    frame.plot.bar(ax=ax, ylim=(0, 1), rot=15)
    ax.set(title='Held-out model comparison', ylabel='Score')
    fig.tight_layout(); fig.savefig(output / 'model_comparison.png', dpi=150); plt.close(fig)
    print(frame.to_string(float_format=lambda value: f'{value:.4f}'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--models', type=Path, default=ROOT / 'ml/artifacts/models/v1.1')
    parser.add_argument('--output', type=Path, default=ROOT / 'ml/reports/evaluation_v1.1')
    args = parser.parse_args()
    evaluate(args.models, args.output)



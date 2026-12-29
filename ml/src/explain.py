"""Probability-space SHAP explanations for the frozen weighted ensemble."""
import json
from functools import lru_cache
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from .preprocessing import FEATURES, ROOT, SEED, load_data, split_data

MODEL_DIR = ROOT / 'ml/models/v1.1'
EXPLAIN_DIR = ROOT / 'ml/models/explain_v1.1'
REPORT_DIR = ROOT / 'ml/reports/shap_v1.1'
MAX_EVALS = 3 * (2 * len(FEATURES) + 1)


def build_explainer(pipeline, background):
    import shap
    model = pipeline.named_steps['model']
    positive = list(model.classes_).index(1)
    def predict(values):
        return model.predict_proba(values)[:, positive]
    masker = shap.maskers.Independent(background, max_samples=len(background))
    return shap.PermutationExplainer(predict, masker, feature_names=FEATURES, seed=SEED)


@lru_cache(maxsize=1)
def load_explanation_service():
    pipeline = joblib.load(MODEL_DIR / 'ensemble.joblib')
    background = np.load(EXPLAIN_DIR / 'background.npy', allow_pickle=False)
    return pipeline, background


def artifacts_available():
    return (MODEL_DIR / 'ensemble.joblib').is_file() and (EXPLAIN_DIR / 'background.npy').is_file()


def explain_record(record):
    pipeline, background = load_explanation_service()
    explainer = build_explainer(pipeline, background)
    frame = pd.DataFrame([record], columns=FEATURES)
    transformed = pipeline.named_steps['transform'].transform(frame)
    probability = float(pipeline.predict_proba(frame)[0, list(pipeline.classes_).index(1)])
    explanation = explainer(transformed, max_evals=MAX_EVALS, silent=True)
    base = float(explanation.base_values[0])
    values = explanation.values[0]
    return {'model_version': 'v1.1', 'classification_probability': probability,
            'predicted_class': 'liver patient' if probability >= 0.5 else 'non-patient',
            'threshold': 0.5, 'base_value': base, 'output_space': 'positive-class probability',
            'contributions': [{'feature': name, 'value': float(value)}
                              for name, value in zip(FEATURES, values)]}


def generate():
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    import shap
    if EXPLAIN_DIR.exists() or REPORT_DIR.exists():
        raise FileExistsError('SHAP outputs already exist. Inspect them before regenerating.')
    pipeline = joblib.load(MODEL_DIR / 'ensemble.joblib')
    x_train, _, _, _ = split_data(load_data())
    transform = pipeline.named_steps['transform']
    background = transform.transform(x_train.sample(24, random_state=SEED))
    sample = transform.transform(x_train.sample(32, random_state=SEED + 1))
    explainer = build_explainer(pipeline, background)
    values = explainer(sample, max_evals=MAX_EVALS, silent=True)
    expected = pipeline.named_steps['model'].predict_proba(sample)[:, 1]
    np.testing.assert_allclose(values.base_values + values.values.sum(axis=1), expected, atol=1e-6)
    EXPLAIN_DIR.mkdir(parents=True)
    REPORT_DIR.mkdir(parents=True)
    np.save(EXPLAIN_DIR / 'background.npy', background, allow_pickle=False)
    importance = dict(zip(FEATURES, np.abs(values.values).mean(axis=0).tolist()))
    summary = {'model_version': 'v1.1', 'method': 'Permutation SHAP', 'output_space': 'positive-class probability',
               'background_rows': 24, 'summary_rows': 32, 'max_evals': MAX_EVALS,
               'scope': 'training partition only', 'mean_absolute_shap': importance}
    (REPORT_DIR / 'summary.json').write_text(json.dumps(summary, indent=2) + '\n', encoding='utf-8')
    shap.plots.beeswarm(values, show=False, max_display=len(FEATURES))
    plt.tight_layout(); plt.savefig(REPORT_DIR / 'summary.png', dpi=150, bbox_inches='tight'); plt.close()
    shap.plots.bar(values, show=False, max_display=len(FEATURES))
    plt.tight_layout(); plt.savefig(REPORT_DIR / 'importance.png', dpi=150, bbox_inches='tight'); plt.close()
    order = np.argsort(np.abs(values.values[0]))
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.barh(np.array(FEATURES)[order], values.values[0, order],
            color=['#c65b45' if v < 0 else '#247b68' for v in values.values[0, order]])
    ax.axvline(0, color='gray', linewidth=1)
    ax.set(title='Training example: SHAP contributions', xlabel='Change in model probability')
    fig.tight_layout(); fig.savefig(REPORT_DIR / 'individual_example.png', dpi=150); plt.close(fig)
    print('Training-only SHAP plots and background generated; additivity verified.')


if __name__ == '__main__':
    generate()

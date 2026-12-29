"""Probability-space SHAP explanations for the frozen weighted ensemble."""
import json
from functools import lru_cache
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from .preprocessing import FEATURES, ROOT, SEED, load_data, split_data
from .models.registry import load_model, selected_version

MODEL_DIR = ROOT / 'ml/artifacts/models/v1.1'
EXPLAIN_DIR = ROOT / 'ml/artifacts/metadata/v1.1'
REPORT_DIR = ROOT / 'ml/reports' / ('shap_' + selected_version())
MAX_EVALS = 3 * (2 * len(FEATURES) + 1)


def build_explainer(pipeline, background):
    import shap
    model = pipeline.named_steps['model']
    positive = list(model.classes_).index(1)
    def predict(values):
        return model.predict_proba(values)[:, positive]
    masker = shap.maskers.Independent(background, max_samples=len(background))
    return shap.PermutationExplainer(predict, masker, feature_names=FEATURES, seed=SEED)


def load_explanation_service():
    registered = load_model()
    return registered.pipeline, registered.background


def artifacts_available():
    try:
        load_model()
        return True
    except (OSError, ValueError, KeyError, ImportError):
        return False


def explain_record(record):
    registered = load_model()
    pipeline, background = registered.pipeline, registered.background
    explainer = build_explainer(pipeline, background)
    frame = pd.DataFrame([record], columns=FEATURES)
    transformed = pipeline.named_steps['transform'].transform(frame)
    probability = float(pipeline.predict_proba(frame)[0, list(pipeline.classes_).index(1)])
    explanation = explainer(transformed, max_evals=MAX_EVALS, silent=True)
    base = float(explanation.base_values[0])
    values = explanation.values[0]
    from .groupings import assign_group
    threshold = registered.metadata["threshold"]
    return {'model_version': registered.version, 'classification_probability': probability,
            'experimental_group': assign_group(probability, registered.groupings),
            'predicted_class': 'liver patient' if probability >= threshold else 'non-patient',
            'threshold': threshold, 'base_value': base, 'output_space': 'positive-class probability',
            'contributions': [{'feature': name, 'value': float(value)}
                              for name, value in zip(FEATURES, values)]}


def generate(version=None):
    version = version or selected_version()
    model_dir = ROOT / "ml/artifacts/models" / version
    explain_dir = ROOT / "ml/artifacts/metadata" / version
    report_dir = ROOT / "ml/reports" / ("shap_" + version)
    import matplotlib
    matplotlib.use('Agg')
    import matplotlib.pyplot as plt
    import shap
    if explain_dir.exists() or report_dir.exists():
        raise FileExistsError('SHAP outputs already exist. Inspect them before regenerating.')
    pipeline = joblib.load(model_dir / 'ensemble.joblib')
    x_train, _, _, _ = split_data(load_data())
    transform = pipeline.named_steps['transform']
    background = transform.transform(x_train.sample(24, random_state=SEED))
    sample = transform.transform(x_train.sample(32, random_state=SEED + 1))
    explainer = build_explainer(pipeline, background)
    values = explainer(sample, max_evals=MAX_EVALS, silent=True)
    expected = pipeline.named_steps['model'].predict_proba(sample)[:, 1]
    np.testing.assert_allclose(values.base_values + values.values.sum(axis=1), expected, atol=1e-6)
    explain_dir.mkdir(parents=True)
    report_dir.mkdir(parents=True)
    np.save(explain_dir / 'background.npy', background, allow_pickle=False)
    importance = dict(zip(FEATURES, np.abs(values.values).mean(axis=0).tolist()))
    summary = {'model_version': version, 'method': 'Permutation SHAP', 'output_space': 'positive-class probability',
               'background_rows': 24, 'summary_rows': 32, 'max_evals': MAX_EVALS,
               'scope': 'training partition only', 'mean_absolute_shap': importance}
    (report_dir / 'summary.json').write_text(json.dumps(summary, indent=2) + '\n', encoding='utf-8')
    shap.plots.beeswarm(values, show=False, max_display=len(FEATURES))
    plt.tight_layout(); plt.savefig(report_dir / 'summary.png', dpi=150, bbox_inches='tight'); plt.close()
    shap.plots.bar(values, show=False, max_display=len(FEATURES))
    plt.tight_layout(); plt.savefig(report_dir / 'importance.png', dpi=150, bbox_inches='tight'); plt.close()
    order = np.argsort(np.abs(values.values[0]))
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.barh(np.array(FEATURES)[order], values.values[0, order],
            color=['#c65b45' if v < 0 else '#247b68' for v in values.values[0, order]])
    ax.axvline(0, color='gray', linewidth=1)
    ax.set(title='Training example: SHAP contributions', xlabel='Change in model probability')
    fig.tight_layout(); fig.savefig(report_dir / 'individual_example.png', dpi=150); plt.close(fig)
    print('Training-only SHAP plots and background generated; additivity verified.')


if __name__ == '__main__':
    generate()


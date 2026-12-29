# Phase 9 explainability

The v1.1 weighted ensemble is explained using Permutation SHAP in positive-class probability space. The explainer operates on the fitted preprocessing output, using 24 training rows as the background. It uses three permutation cycles per example, with a maximum of 63 evaluations.

The base value plus the feature contributions reconstructs the ensemble's liver-patient classification probability within numerical tolerance. Positive contributions increase that output relative to the baseline and negative contributions decrease it.

## Outputs

- `ml/reports/shap_v1.1/summary.png` shows contributions across 32 sampled training rows.
- `importance.png` shows mean absolute SHAP values for those rows.
- `individual_example.png` shows one training example's contributions.
- `summary.json` records the settings and aggregate importance values.
- `ml/models/explain_v1.1/background.npy` is the local explanation background. Keep it with the matching model artifact.

The API returns a classification and its contributions from `POST /api/v1/predictions` or `POST /api/v1/explanations`. The Explainability view displays the global plots. The assessment view displays individual contributions.

## Interpretation and limits

SHAP describes how this model uses features. It does not establish medical causation or a diagnosis. The classification probability does not estimate mortality. Results depend on the background sample and approximation settings. Independent masking can create unrealistic combinations when features are correlated. The global sample is small and represents training data only.

## Verification

The generation step checked additivity on all 32 examples. A synthetic input was also checked through the prediction API. The combined test suite and frontend build passed. Third-party deprecation warnings remain.

To regenerate, preserve the existing output directories first. The generator refuses to overwrite them. From the project root run `.\.venv\Scripts\python.exe -m ml.src.explain` after moving the prior outputs to an appropriate archive location inside the project.

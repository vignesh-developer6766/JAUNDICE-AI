# SHAP explanations

The API returns feature contributions for the selected ensemble and a baseline. Contributions describe how the model output differs from the background reference. The background was generated from training data and stored under `ml/artifacts/metadata/rebuild-v1`.

The generation workflow checks additivity and produces a summary report under `ml/reports/shap_rebuild-v1`. Use `ml/src/explain.py` for the implementation. The dashboard displays contributions for a submitted record.

Explanations depend on the model, preprocessing and background sample. They do not identify causal effects or validate a diagnosis. Model outputs and grouping labels remain research-only.


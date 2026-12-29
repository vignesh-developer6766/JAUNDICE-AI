# Phase 8 held-out evaluation

The frozen v1.1 pipelines were evaluated on 114 records using threshold 0.5. The positive class is liver patient. No model was tuned using this holdout.

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC |
| --- | ---: | ---: | ---: | ---: | ---: |
| Logistic Regression | 75.44% | 92.06% | 71.60% | 80.56% | 0.8186 |
| Random Forest | 73.68% | 89.23% | 71.60% | 79.45% | 0.8167 |
| XGBoost | 71.93% | 76.34% | 87.65% | 81.61% | 0.7609 |
| Weighted Ensemble | 73.68% | 83.12% | 79.01% | 81.01% | 0.8156 |

Logistic Regression had the highest accuracy on this split. XGBoost had the highest recall and F1. The sample is small and these differences do not establish clinical superiority.

## Outputs

`ml/reports/evaluation_v1.1/metrics.json` contains full classification reports, average precision and confusion matrices. The same directory contains ROC curves, precision-recall curves, confusion matrices, model comparison plots and `paper_comparison.csv`.

The API serves the aggregate report at `/api/v1/model/metrics` and charts at `/api/v1/model/charts/{chart}`. The dashboard Performance view displays measured values and ROC and precision-recall curves.

## Comparison with the brief

The comparison CSV records measured minus brief-reported values on a 0–1 scale. The conference PDF is still missing, so the reported reference values and evaluation protocol remain unverified.

The downloaded UCI data matched the brief's row and class counts. The 456/114 split uses seed 42, whose equivalence to the paper's split is unknown. Our pipeline uses categorical-aware SMOTENC inside training folds. The paper's exact resampling, preprocessing, package versions and positive-class convention have not been confirmed. These differences may explain the metric gaps. A valid replication comparison requires the full paper and its protocol.

## Reproduction

From the project root, choose a new report directory to preserve existing outputs.

    .\.venv\Scripts\python.exe -m ml.src.evaluate --output ml/reports/evaluation_reproduction
    .\.venv\Scripts\python.exe -m pytest backend/tests ml/tests -q

The holdout has now been inspected. Keep it out of subsequent tuning and use new validation data for future model changes.

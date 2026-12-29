# Model evaluation

The rebuild-v1 held-out evaluation uses 114 records, 81 positive and 33 negative. Metrics are calculated at threshold 0.5. Full classification reports and confusion matrices are in `ml/reports/evaluation_rebuild-v1/metrics.json`.

| Model | Accuracy | ROC AUC |
| --- | ---: | ---: |
| Logistic regression | 0.7544 | 0.8186 |
| Random forest | 0.7368 | 0.8167 |
| XGBoost | 0.7193 | 0.7609 |
| Ensemble | 0.7368 | 0.8156 |

The confusion matrix order is non-patient, liver patient. Model cards record provenance and artifact hashes. These results reflect one internal split and do not establish clinical effectiveness. The conference paper comparison remains unverified.


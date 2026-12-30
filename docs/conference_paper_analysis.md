# Conference paper analysis

Status: blocked pending the original six-page PDF. No PDF was found in the reference project or its backups. The supplied text is a project brief. Title and keyword web searches (including `"ILPD" "0.34" "0.33" "75.44"` and `"jaundice" "Indian Liver Patient" "SHAP" "weighted soft voting" "570"`) did not establish a publicly indexed exact paper match. No unrelated paper was substituted.

## Brief-derived claims awaiting verification
The brief describes binary ILPD liver-patient classification, LR/RF/XGBoost and weighted soft voting (0.34/0.33/0.33), SHAP and separate global mortality analysis. It reports 583 original records and 570 after duplicate removal, with 406 positive and 164 negative records. The reported metrics are reference values supplied by the user and have not been checked against the paper.

| Model | Accuracy | Precision | Recall | F1 | AUC |
| --- | ---: | ---: | ---: | ---: | ---: |
| Logistic Regression | 72.81% | 93.10% | 66.67% | 77.70% | 0.81 |
| Random Forest | 70.18% | 87.30% | 67.90% | 76.39% | 0.82 |
| XGBoost | 70.18% | 75.27% | 86.42% | 80.46% | 0.74 |
| Hybrid | 75.44% | 85.33% | 79.01% | 82.05% | 0.80 |

## Questions for the paper review
Verify the objective, population, inclusion criteria, target mapping, features and units, duplicate handling, split seed, preprocessing and SMOTE placement. Record model parameters, ensemble formula, threshold policy, SHAP method, mortality source and units, architecture, evaluation protocol, results, limitations and future work with page references.

The original brief says exact risk thresholds are unavailable. Confirm whether the paper defines any and whether a separate outcome exists. ILPD labels support binary classification only. The WHO series describes population cirrhosis mortality. Neither provides individual mortality risk or validated jaundice severity grades.

## Methodology differences to verify
The existing implementation uses a seed-42 stratified 80:20 split, training-fold SMOTENC, standard scaling, five-fold ROC-AUC evaluation and permutation SHAP with 24 training background rows. Whether these match the paper is unknown. Existing held-out results differ from the brief. Do not tune to match them. The PDF and its protocol are needed for a defensible comparison.

# Phase 7 model training

The four pipelines in `ml/models/v1.1` were trained on the 456-row training partition. The 114-row holdout was not evaluated. Each pipeline includes fitted preprocessing and its estimator.

## Training cross-validation

Five stratified folds, shuffled with seed 42, were scored using ROC-AUC. The following values are the mean and standard deviation across folds.

| Model | Mean ROC-AUC | Standard deviation |
| --- | ---: | ---: |
| Logistic Regression | 0.7024 | 0.0207 |
| Random Forest | 0.7008 | 0.0494 |
| XGBoost | 0.6688 | 0.0529 |
| Weighted soft voting | 0.6894 | 0.0423 |

Logistic Regression had the highest mean in this run. These are cross-validation scores, and comparison with the paper's reported holdout metrics is deferred to Phase 8.

## Configuration

- Logistic Regression uses C = 10 and max_iter = 2000.
- Random Forest uses 200 trees and max_depth = 4.
- XGBoost uses 300 trees, max_depth = 5 and learning_rate = 0.05.
- Soft voting weights are 0.34, 0.33 and 0.33 in that order.
- The recorded classification threshold is 0.5. The `classify` helper supports another threshold.
- Source label 1 maps to the positive liver-patient class. Source label 2 maps to class 0.

Each fold fits its own preprocessing and SMOTENC sampler. The final pipelines are fitted on the training partition. Model metadata records package versions, dataset checksum, settings and fold scores.

## Reproduction

Run from the repository root using the project environment.

    .\.venv\Scripts\python.exe -m ml.src.train --output ml/models/new-run
    .\.venv\Scripts\python.exe -m ml.src.verify_models
    .\.venv\Scripts\python.exe -m pytest ml/tests -q

Training refuses to overwrite a nonempty output directory. The verification command checks the existing v1.1 artifacts using training inputs.

The earlier v1 run is retained for traceability. It emitted a SciPy optimizer compatibility warning with SciPy 1.18.1. The v1.1 run uses SciPy 1.14.1 and completed without that warning. Use v1.1 with its recorded dependencies.

These models classify ILPD records. Their probabilities do not estimate individual mortality or establish clinical validity.

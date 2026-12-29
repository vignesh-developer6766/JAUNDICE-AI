# Model training

ILPD is deduplicated before a stratified 80/20 split using seed 42. Source class 1 is the positive liver-patient label and source class 2 is negative. The split has 456 training and 114 held-out rows.

Numeric features are median-imputed and standardized. Gender is ordinal-encoded. SMOTENC operates inside each training pipeline, including cross-validation folds. Logistic regression, random forest and XGBoost are combined by weighted soft voting. The registered decision threshold is 0.5. Version metadata records the parameters, weights, features and package versions.

## Reproduce a new version

Use a fresh version name to preserve existing artifacts. From the project root in PowerShell:

~~~powershell
$env:MODEL_VERSION = "NEW_VERSION"
.\.venv\Scripts\python.exe -m ml.src.train --output ml/artifacts/models/NEW_VERSION
.\.venv\Scripts\python.exe -m ml.src.evaluate --models ml/artifacts/models/NEW_VERSION --output ml/reports/evaluation_NEW_VERSION
.\.venv\Scripts\python.exe -m ml.src.explain
.\.venv\Scripts\python.exe -m ml.src.fit_groupings --version NEW_VERSION
.\.venv\Scripts\python.exe -m scripts.register_model NEW_VERSION
.\.venv\Scripts\python.exe -m scripts.build_model_cards --version NEW_VERSION
~~~

The grouping script derives probability tertiles from five-fold training out-of-fold predictions. It uses the model configuration in train.py. If that configuration changes, regenerate all related outputs under a new version. The groupings have no validated clinical meaning.

The API selects rebuild-v1 by default. Set MODEL_VERSION in the backend environment to use another fully registered version. The registry checks artifacts and runtime package versions.


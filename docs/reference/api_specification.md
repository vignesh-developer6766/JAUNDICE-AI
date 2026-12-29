# API specification

The FastAPI application exposes OpenAPI at /openapi.json and interactive documentation at /docs. Start it from the project root using the command in README.md.

## Service and models

| Method | Path | Purpose |
| --- | --- | --- |
| GET | / | Project information |
| GET | /health | Service status and artifact availability |
| GET | /api/v1/model/info | Model version and threshold |
| GET | /api/v1/model/metrics | Held-out evaluation report |
| GET | /api/v1/model/charts/{chart} | ROC, precision-recall, confusion or comparison PNG |

Chart names are roc_curves, precision_recall_curves, confusion_matrices and model_comparison.

## Assessment and explanation

POST /api/v1/predictions and POST /api/v1/explanations accept the same JSON object. Required fields are age, gender, total_bilirubin, direct_bilirubin, alkaline_phosphatase, alt, ast, total_proteins, albumin and albumin_globulin_ratio. Gender accepts Male or Female. Numeric fields must be finite and nonnegative. Numeric strings and extra fields are rejected.

Responses include model_version, classification_probability, predicted_class, threshold, base_value, output_space and contributions. Contributions are feature and value pairs. The baseline plus contributions approximates the positive-class probability. This classification does not estimate personal mortality.

GET /api/v1/explanations/summary returns training-sample SHAP importance. GET /api/v1/explanations/charts/{chart} accepts summary, importance and individual_example.

GET /api/v1/predictions and GET /api/v1/predictions/{prediction_id} return 503 while history persistence is disabled. Enabled history stores outputs and contributions, excluding raw assessment inputs.

GET /health/database checks the configured database connection.

## Population analytics

GET /api/v1/analytics/options lists available years, countries, ages and sexes.

| Path | Filters |
| --- | --- |
| /api/v1/analytics/overview | year, country, age_group, sex |
| /api/v1/analytics/countries | year, country, age_group, sex |
| /api/v1/analytics/trends | country, age_group, sex |
| /api/v1/analytics/age-groups | year, country, sex |
| /api/v1/analytics/gender | year, country, age_group |

Country filters use ISO-3 codes. Defaults are 2023, All ages and Both sexes. Rates are per 100,000. Age-standardized rates are available for individual all-age country slices. See population_analytics.md for definitions.

## Errors

Errors have an error object containing code and message. Validation errors also include fields with paths and messages. Invalid requests return 422. Missing artifacts or disabled history return 503. Unexpected prediction failures return 500. No patient inputs are written to application logs.

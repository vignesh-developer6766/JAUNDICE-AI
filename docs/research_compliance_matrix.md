# Research compliance matrix

Requirements are derived from the supplied brief. Paper-specific compliance remains unverified until the original PDF is available.

| Requirement | Evidence | Status |
| --- | --- | --- |
| Preserve reference | existing_project_inventory.csv, existing_project_audit.md | Verified for inventoried files |
| ILPD validation and preprocessing | ml/src/preprocessing.py, ml/tests | Implemented and tested |
| Training-only resampling and cross-validation | ml/src/train.py, ml/src/preprocessing.py | Implemented and tested |
| LR, RF, XGBoost and weighted ensemble | ml/artifacts/models/rebuild-v1 | Trained |
| Held-out evaluation | ml/reports/evaluation_rebuild-v1 | Generated |
| Versioned artifacts and model cards | ml/artifacts/metadata/rebuild-v1 | Generated and checked |
| Experimental grouping | ml/src/fit_groupings.py | Training out-of-fold tertiles, research only |
| SHAP | ml/src/explain.py, ml/reports/shap_rebuild-v1 | Generated and additivity checked |
| WHO mortality analytics | mortality_data, data/mortality, backend/app/analytics | Implemented and tested |
| Prediction and population APIs | backend/app, backend/tests | Implemented and tested |
| PostgreSQL and optional history | backend/migrations, backend/tests/test_postgresql_live.py | Live local test passed |
| Responsive dashboard | frontend/src, frontend/tests, frontend/e2e | Unit and browser tests passed |
| Deployment | docker, compose.yaml, render.yaml | Prepared, container and hosting verification pending |
| Conference paper replication | conference_paper_analysis.md | Original PDF unavailable |
| Clinical validation | limitations.md | Not established |

See test_results.md for execution evidence and remaining verification limits.


# Existing project audit

## Scope and preservation
Reference: D:/JAUNDICE-AI. Rebuild: D:/JAUNDICE-AI-REBUILD. Phase 0 inspected the reference read-only. No application code, model, dataset, or frontend was copied or executed. The inventory in existing_project_inventory.csv records SHA-256 and byte size for 140 files. It excludes Git internals, virtual environments, dependency caches, generated build/cache directories and historical backups. Raw data and local database files are inventoried by name and hash only.

## Inventory and reuse decisions
| Area | Existing material | Decision |
| --- | --- | --- |
| Backend | backend/app/main.py, schemas.py, api/analytics.py, population.py, database.py, db_models.py, db_repository.py | Reuse validation, aggregation and persistence patterns. Split routes, services and repositories into the requested modules. |
| Frontend | frontend/src/main.tsx, api.ts, Population.tsx, pages and components | Reuse routing, chart and assessment components. Add missing result fields, date filters, units once verified, and explicit experimental labeling. |
| ML | ml/src/preprocessing.py, train.py, evaluate.py, explain.py, verify_models.py, eda.py | Reuse reproducible split, pipelines, evaluation and SHAP approach after checking artifact compatibility. Add configurable version registry and validation-only category selection. |
| Models | ml/models/v1 and v1.1 contain four joblib files and metadata each. v1.1 also has explain_v1.1/background.npy. | Prefer v1.1 as a candidate. Do not copy or load yet. Earlier training report notes a SciPy compatibility warning for v1. |
| Data | ml/data/raw/ilpd.csv and archive, processed train/test CSVs; mortality_data/raw workbooks and processed cirrhosis.csv, manifest and quality report | Reverify source, checksum, schema and terms before any transfer. Keep the two data pipelines independent. |
| Reports | ml/reports/eda, evaluation_v1.1, shap_v1.1 and validation JSON | Reuse as historical evidence with provenance. Recreate outputs only in new paths after verification. |
| Database | SQLAlchemy models, Alembic migration, offline PostgreSQL SQL, local SQLite database | Reuse migration patterns. Live PostgreSQL remains unverified. Rebuild import tracking and audit-event records if required. Do not transfer the local database. |
| Tests | backend/tests, ml/tests, frontend/tests, frontend/e2e and playwright.config.ts | Reuse functional tests as templates. Adapt imports and add missing requirements and PostgreSQL integration tests. |
| Configuration | backend/requirements.txt, ml/requirements.txt, frontend/package.json and lockfile, Vite and TypeScript configs, .env.example | Reuse compatible dependency choices. Pin backend ranges and document the tested runtime. |
| Deployment | No root Dockerfile, Compose or Render configuration found in the inventoried tree | Prepare and verify in Phase 13. No deployment was attempted. |
| Notebooks | No .ipynb found in the inventoried project | Create a purposeful analysis notebook only if needed in the EDA phase. Existing EDA scripts are available. |
| Paper | No conference PDF found in project or historical backups | Full six-page review is blocked pending the actual paper. |

## Existing API surface
GET /, /health, /health/database, /api/v1/model/info, /api/v1/model/metrics, /api/v1/model/charts/{chart}.
POST /api/v1/predictions and /api/v1/explanations.
GET /api/v1/predictions and /api/v1/predictions/{prediction_id}.
GET /api/v1/explanations/summary and /api/v1/explanations/charts/{chart}.
GET /api/v1/analytics/options, overview, countries, trends, age-groups and gender under /api/v1/analytics/.

The requested rebuild endpoint names differ. Plan explicit route contracts and compatibility tests rather than silently changing semantics.

## Artifact review
The v1.1 metadata declares seed 42, source mapping 1 to positive and 2 to negative, 456 training rows, threshold 0.5, feature order age, total_bilirubin, direct_bilirubin, alkaline_phosphatase, alt, ast, total_proteins, albumin, albumin_globulin_ratio, gender. This matches the declared FEATURES ordering in preprocessing.py. The metadata records Python 3.12.10, NumPy 2.2.3, SciPy 1.14.1, pandas 2.2.3, scikit-learn 1.6.1, imbalanced-learn 0.13.0 and XGBoost 2.1.4. Inventory hashes identify the actual files. The metadata does not record per-artifact checksums or full held-out metrics. Matching declarations do not prove binary compatibility or internal feature ordering. Before reuse, verify trusted artifact loading in the pinned environment, classes, transformed feature order, weighted probabilities and SHAP additivity. No artifact transfer was made in Phase 0.

## Technical gaps
- The inference service hardcodes v1.1 and threshold 0.5. Add a versioned registry with artifact checksums, metadata validation and explicit selection.
- Risk groupings, threshold selection on validation data and category configuration are absent. No clinical thresholds are established.
- Prediction history is optional and lacks date filtering. The result does not include a timestamp unless retrieved from history.
- The assessment form requires every value and lacks verified measurement units. Training imputation does not mean the current API accepts missing fields.
- Required route names and response contracts differ from the requested paths. Population endpoints use analytics naming and do not expose a dedicated ASMR route.
- Database models lack import-run records and audit-event records. PostgreSQL was checked offline only. SQLite round trips were previously reported.
- Frontend has locally composed UI primitives, with Radix and class-variance utilities. Full shadcn component provenance has not been established.
- Existing dependency ranges and lockfiles provide partial reproducibility. Some historical reports describe older phase states.
- Deployment and live hosting remain unverified. Production data and model distribution need a reproducible procedure.

## Historical tests
The original docs/test_results.md reports 36 Python tests, 6 frontend tests, 2 dataset validator tests, 2 Playwright tests and a production build passing. These are prior results, not reruns in Phase 0. PostgreSQL and clinical validation remain unverified.

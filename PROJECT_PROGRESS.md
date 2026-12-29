# Project progress

## Completed
- Phase 0 workspace and tool audit recorded in WORKSPACE_VERIFICATION.md.
- Draft requirements, architecture, data flow, technical decisions and research gaps from the supplied brief.
- Created FastAPI foundation with health, project information, assessment validation and explicit unavailable responses.
- Created React dashboard foundation with overview, assessment, population and methodology views.
- Added backend test cases, setup instructions and a test status report.
- Verified configuration JSON and required source file presence with Node.js.

## Phase 5 verified
- Downloaded UCI ILPD and recorded attribution, license and checksums.
- Validated 583 rows, 13 duplicates, 570 unique rows and four missing ratio values.
- Added dataset dictionary, quality report, preprocessing plan and two passing Node validator tests.

## Phase 6 verified
- Created and tested reproducible stratified splitting, imputation, scaling, categorical encoding and training-only SMOTENC pipeline.
- Generated 456 training and 114 test rows, eight training-only EDA plots and a preprocessing summary.
- Four Python preprocessing tests passed. Python 3.12.10 and project-local dependencies now work in the approved execution environment.

## Phase 7 verified
- Trained Logistic Regression, Random Forest, XGBoost and weighted soft-voting pipelines.
- Saved v1.1 artifacts and metadata under ml/models/v1.1. Verified reloads and weighted probabilities.
- Five-fold training ROC-AUC results are recorded in docs/model_training_report.md.
- Six Python ML tests passed. The held-out test set remains unevaluated.

## Phase 8 verified
- Evaluated four frozen v1.1 models on the 114-record holdout at threshold 0.5.
- Generated metrics, classification reports, paper-brief comparisons and four chart files.
- Added the model metrics API and dashboard Performance view.
- Combined backend and ML tests passed 15 tests. The frontend production build passed.

## Phase 9 verified
- Generated probability-space SHAP summaries and individual contribution plots from training records.
- Integrated prediction and explanation API routes with assessment results and an Explainability dashboard view.
- Verified SHAP additivity, API responses, 17 Python tests and the frontend production build.

## Phase 10 verified
- Downloaded WHO GHE workbooks and extracted cirrhosis estimates for 185 countries or areas.
- Validated 35,520 records across eight years, eight age groups and three sex categories.
- Added population API routes, dashboard filters, country rankings, trends and demographic charts.
- Combined tests passed 20 tests and the frontend production build passed.

## Phase 11 verified
- Split population routes into an API router and added typed request and response schemas.
- Added consistent errors, request timing and explicit disabled-history endpoints.
- Verified 25 Python tests, the real prediction route, analytics and OpenAPI.

## Phase 12 verified
- Added SQLAlchemy models, Alembic migrations, PostgreSQL driver support and a local SQLite database.
- Imported 35,520 WHO records and 24 model metrics. Database-backed analytics and optional history are implemented.
- SQLite migration, repeat import, database reads and history round trip passed. PostgreSQL DDL compiled offline.
- A live PostgreSQL server was unavailable for testing.

## Phase 13 verified
- Rebuilt the React workspace with routed dashboard, assessment, population, history, performance, explainability and methodology views.
- Added responsive navigation, Tailwind styling, reusable UI components and API-backed Recharts visualizations.
- Added frontend tests and history pagination totals. Four frontend tests, the production build and 28 backend/ML tests passed.
- Checked the live dashboard in a browser with API-backed charts and metrics. Full browser end-to-end coverage remains pending.

## Blocked or pending
- Full paper review. Expected reference/conference 2026.pdf is missing.
- Restricted shell cannot launch the WindowsApps Python alias. Approved execution works.
- Live PostgreSQL verification, browser history with persistence enabled and deployment preparation remain pending.

Clinical performance has not been verified. Browser checks cover the research workflows described in Phase 14. See docs/test_results.md for checks and errors.


## Phase 14 verified

- Consolidated health and population response types with the Axios API service.
- Verified a live browser submission using synthetic inputs, real model loading and SHAP output.
- Verified population filtering and navigation to performance, explainability and history.
- Added a real-model prediction and explanation round trip through an isolated SQLite database.
- Passed 29 backend/ML tests, four frontend tests and the production build.
- Browser history was checked in its default disabled state. Database persistence was verified separately through the API test.
- Live PostgreSQL verification and deployment remain pending.

Next is Phase 15, testing and error fixing.


## Phase 15 verified

- Added functional data validation, saved ensemble, result rendering and loading-state tests.
- Added repeatable Playwright tests for the live assessment and population journey and narrow-screen navigation.
- Passed 36 Python tests, 6 frontend tests, 2 dataset validator tests, 2 Playwright tests and the production build.
- Fixed missing Node type declarations after the first build failed.
- Bundled Chromium download stalled. Installed Chrome successfully ran the browser tests.
- Live PostgreSQL and clinical validation remain unverified.

Next is Phase 16, deployment preparation.

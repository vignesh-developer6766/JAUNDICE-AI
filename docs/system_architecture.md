# System architecture

## Assessment

The React form submits validated ILPD features to FastAPI. The model registry loads the selected version, checks its metadata and artifacts, and uses the fitted preprocessing and ensemble to compute a positive-class probability. The explanation service produces probability-space SHAP contributions. Optional persistence records the result and explanation. The UI shows the model version, timestamp and experimental grouping.

## Population

WHO workbooks are processed into independently validated cirrhosis aggregates. The analytics layer reads the processed CSV or imported database rows and calculates filtered summaries, trends and distributions. These records have no patient-level link to ILPD.

## Training

ILPD is validated and deduplicated before the stratified split. Pipelines fit preprocessing and SMOTENC within training folds. Evaluation uses the held-out partition. Training outputs, version metadata, hashes, explanation background and experimental grouping boundaries are recorded separately.

## Components

- backend/app contains HTTP routes, schemas, services, analytics, database and repositories.
- ml/src contains training, evaluation, model registration support and explanation workflows.
- frontend/src contains routed views, API clients and reusable components.
- data holds source snapshots and processed outputs.
- Alembic manages database schema changes. Persistence is optional for local use.


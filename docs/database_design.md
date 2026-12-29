# Database design

PostgreSQL is the production database. SQLAlchemy manages connections and Alembic manages schema revisions. SQLite is available for local development.

## Tables

- model_versions records the version, artifact reference, threshold and creation time.
- model_metrics stores model, metric, evaluation split and measured value for each version.
- countries stores ISO-3 codes and names.
- mortality_statistics stores WHO cause, source, year, age, sex, deaths, population and rates. A unique constraint identifies each country and demographic slice.
- predictions stores optional classification outputs and model metadata.
- prediction_explanations stores feature contributions linked to a prediction.

The initial migration is in backend/migrations/versions. Offline PostgreSQL DDL is in backend/migrations/postgresql_initial.sql.

## Local development

From the project root, install backend dependencies and run the migration and import.

    .\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
    .\.venv\Scripts\python.exe -m alembic -c backend/alembic.ini upgrade head
    .\.venv\Scripts\python.exe -m backend.app.db_repository

The default database is backend/data/jaundice_dev.sqlite3. To make the API read the imported database, set DATABASE_URL in the same terminal before starting the API.

    $env:DATABASE_URL = 'sqlite:///' + (Join-Path (Get-Location) 'backend/data/jaundice_dev.sqlite3').Replace('\','/')

Without DATABASE_URL, population and metric routes read the bundled reports and CSV. The import is repeatable when the existing WHO slice has the expected row count. A partial import requires inspection.

## PostgreSQL

Set DATABASE_URL to the PostgreSQL connection URL supplied by your database provider. The application accepts postgresql+psycopg URLs and normalizes postgres and postgresql URL schemes for Psycopg. Run the same migration and import commands against the intended database. The example environment file is a template and is not loaded automatically by Alembic.

GET /health/database checks a connection to the configured database. The local SQLite migration, import, API reads and history round trip were tested. PostgreSQL DDL was generated and compiled offline. A live PostgreSQL server was unavailable for verification.

## Prediction history

History is disabled by default. When PREDICTION_HISTORY_ENABLED is true, successful predictions store the output, model version and SHAP contributions. Raw assessment inputs are not stored. The database must be migrated and seeded first. History routes support a limit and offset and return 404 for an unknown identifier.

Stored outputs and explanations can still be sensitive. Define retention and access arrangements before enabling history in a shared environment. This project does not yet implement a retention schedule.
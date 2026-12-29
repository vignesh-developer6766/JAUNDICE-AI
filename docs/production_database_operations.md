# PostgreSQL operations

## Verified locally

The disposable PostgreSQL 17.12 integration run applied Alembic migrations, imported all 35,520 WHO rows, repeated the import, saved and retrieved a prediction, and checked date-filtered history. It also inspected the prediction date and mortality year/country indexes and the mortality slice constraint. A forced transaction rollback and an empty checked-out connection count were verified.

The Linux startup check used SQLite for its isolated runtime database. PostgreSQL was tested separately on Windows. A hosted PostgreSQL instance has not been connected.

## Connection and startup

Set DATABASE_URL to the PostgreSQL connection URL supplied by the hosting environment. The application accepts postgres:// and postgresql:// URLs and converts them to the SQLAlchemy psycopg driver form. Set MODEL_VERSION to the registered version. PREDICTION_HISTORY_ENABLED controls persistence and defaults to false.

Run the migration and import from the project root before starting the API.

~~~powershell
.\.venv\Scripts\python.exe -m alembic -c backend/alembic.ini upgrade head
.\.venv\Scripts\python.exe -m backend.app.db_repository
~~~

The database health endpoint is /health/database. Repeated imports recognize the existing WHO slices. The integration runner is available under tools/postgres.

## Backup

Use the PostgreSQL client version appropriate for the server. The following PowerShell example assumes PGURI is already set locally to the connection URI and the backup location is available. Keep the resulting backup in the approved storage location.

~~~powershell
pg_dump --format=custom --file=chosen-backup.dump "$env:PGURI"
if ($LASTEXITCODE -ne 0) { throw "Backup failed" }
~~~

## Restoration

Create a separate empty destination database through the normal hosting process. Set RESTORE_PGURI to its connection URI. Restore into that destination and check the exit code.

~~~powershell
pg_restore --no-owner --exit-on-error --dbname="$env:RESTORE_PGURI" chosen-backup.dump
if ($LASTEXITCODE -ne 0) { throw "Restore failed" }
~~~

Verify the migration revision, mortality row count, model metrics and a known synthetic prediction in the restored database. Point a local API at the restored destination and check its database health and history. These backup and restore commands were documented for the deployment operator and were not executed in this environment. The available PostgreSQL integration distribution does not include pg_dump or pg_restore.


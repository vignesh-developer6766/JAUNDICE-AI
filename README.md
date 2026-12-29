# JAUNDICE AI

A research application for exploring liver-patient classification and WHO cirrhosis mortality estimates. It combines a FastAPI service, a React dashboard, reproducible ML artifacts and optional database persistence.

**Research use only.** The classifier predicts the ILPD liver-patient label. It does not diagnose jaundice, determine clinical severity or estimate an individual’s mortality. Population estimates are a separate dataset.

## Run locally on Windows

Install Python 3.12 and Node.js 20 or later. From this project directory, use PowerShell.

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd frontend
npm ci
cd ..
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload
~~~

In a second terminal, run `cd D:\JAUNDICE-AI-REBUILD\frontend` followed by `npm run dev`. Open the URL printed by Vite. API documentation is at http://127.0.0.1:8000/docs.

The default application reads bundled artifacts and datasets. History is disabled until a database is configured and history is enabled.

## Optional persistent history

In the backend terminal, before starting the API, set the following values and initialize the database.

~~~powershell
$env:DATABASE_URL = "sqlite:///D:/JAUNDICE-AI-REBUILD/backend/data/jaundice_dev.sqlite3"
$env:PREDICTION_HISTORY_ENABLED = "true"
.\.venv\Scripts\python.exe -m alembic -c backend/alembic.ini upgrade head
.\.venv\Scripts\python.exe -m backend.app.db_repository
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload
~~~

History stores prediction outputs, timestamps and model identifiers. Use synthetic examples for development.

## Project map

- `backend/` FastAPI routes, analytics, persistence, migrations and tests
- `frontend/` React, TypeScript, Vite and browser tests
- `ml/` training, evaluation, SHAP, model artifacts and EDA notebook
- `data/` ILPD and WHO source and processed datasets
- `mortality_data/` WHO download, transformation and validation
- `docs/` architecture, data, evaluation, deployment and research limitations
- `scripts/` model registration and verification utilities

## Verify

~~~powershell
.\.venv\Scripts\python.exe -m pytest backend/tests ml/tests
.\.venv\Scripts\python.exe -m pip check
cd frontend
npm test
npm run build
npm run test:e2e
npm run test:production
~~~

Browser tests require Playwright Chromium and available local ports. See [test results](docs/test_results.md) for the runs actually completed, [deployment](docs/deployment_guide.md) for containers and hosting, and [limitations](docs/limitations.md) for research constraints.

## Data attribution

ILPD is from the [UCI Machine Learning Repository](https://doi.org/10.24432/C5D02C), attributed to Ramana and Venkateswarlu under CC BY 4.0. Population data are derived from [WHO Global Health Estimates](https://www.who.int/data/gho/data/themes/mortality-and-global-health-estimates/ghe-leading-causes-of-death/). See the dataset metadata for scope, transformations and terms. WHO does not endorse this application.


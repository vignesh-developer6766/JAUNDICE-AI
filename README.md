# Jaundice AI

A research dashboard for ILPD classification and independent population mortality analysis. Four models have been trained and evaluated. The weighted ensemble serves research predictions and SHAP explanations. Population views use WHO cirrhosis mortality estimates. It is not suitable for clinical decisions.

## Current scope

The React dashboard provides overview, assessment, population, performance, explainability and methodology views. FastAPI serves classification results, SHAP contributions and evaluation charts. Prediction history is disabled by default and can be enabled through the database configuration described in docs/database_design.md.

## Development setup

Use an installed Python 3.11 or compatible supported version and Node.js with npm. From `D:\JAUNDICE-AI` in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt -r ml/requirements.txt
```

Start the API in a terminal:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload
```

Start the frontend in another terminal from the project root:

```powershell
Set-Location frontend
npm install
npm run dev
```

Open the URL printed by Vite. The development proxy forwards API and health requests to port 8000. Swagger is available at `http://127.0.0.1:8000/docs`.

## Checks

From the project root, run `.\.venv\Scripts\python.exe -m pytest backend/tests ml/tests -q`. From `frontend`, run `npm test` and `npm run build` after installing dependencies. See `docs/test_results.md` for actual verification status.

## Research inputs

Place the full paper at `reference/conference 2026.pdf`. See `docs/dataset_documentation.md`, `docs/model_evaluation_report.md`, `docs/explainability_report.md` and `docs/population_analytics.md` for provenance and results. Database setup is in `docs/database_design.md`. ILPD classification probability must never be presented as a personal mortality probability.


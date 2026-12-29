# Test results

## Foundation checks

- Workspace and source file creation succeeded.
- Python is unavailable through the WindowsApps alias. Backend tests were written but could not be run.
- `npm install --no-audit --no-fund` did not finish within 60 seconds and was interrupted.
- `npm install --offline --no-audit --no-fund --fetch-retries=0` failed with `ENOTCACHED` for `@types/react`.
- `npm run build` failed because `tsc` was unavailable after dependency installation failed.

These initial blockers were resolved for the build and API tests in Phase 8. Database and browser end-to-end tests remain pending.

## Phase 5
- node ml/src/data/validate.mjs completed successfully on the downloaded UCI CSV.
- node --test ml/tests/validate.test.mjs passed 2 tests.

## Phase 6
- Python 3.12.10, project-local virtual environment.
- pytest ml/tests/test_preprocessing.py -q: 4 passed.
- pip check: no broken requirements.
- Training-only EDA generation completed with eight plots and a 456/114 split.

## Phase 7

- Full Python ML test suite passed 6 tests.
- pip check passed with no broken requirements.
- Four v1.1 artifacts reloaded and passed probability checks.
- The ensemble matched the weighted average of its members on training inputs.
- Held-out evaluation has not run.

## Phase 8

- Held-out evaluation completed for all four v1.1 models.
- Combined backend and ML suite passed 15 tests.
- The actual metrics and ROC chart API routes returned the expected responses.
- The frontend production build passed.

## Phase 9

- Combined backend and ML suite passed 17 tests.
- SHAP additivity passed for 32 training examples and a synthetic API input.
- Prediction, SHAP summary and chart routes returned expected responses.
- Frontend production build and pip check passed.
- Third-party Pyparsing and Starlette deprecation warnings remain.

## Phase 10

- WHO dataset validation passed for 35,520 aggregate records.
- Combined backend and ML suite passed 20 tests.
- Population API filters, series and aggregation checks passed.
- Frontend production build passed.

## Phase 11

- Combined backend and ML suite passed 25 tests.
- Synthetic prediction, analytics and OpenAPI requests passed after the API refactor.
- Validation, disabled history and prediction failure responses were tested.
- Tests reported third-party Pyparsing and Starlette deprecation warnings.

## Phase 12

- SQLite migration and import succeeded. A second import skipped existing records.
- Database-backed analytics, metrics, connection check and optional history round trip passed.
- PostgreSQL SQL generation and dialect compilation passed offline. No live PostgreSQL server was available.

## Phase 13

- Frontend production build and four component tests passed.
- Backend and ML suite passed 28 tests with 15 third-party warnings.
- Browser dashboard state showed the connected API, mortality trend and model comparison.
- History was disabled by default. Full browser end-to-end coverage remains pending.

## Phase 14

- Backend and ML suite passed 29 tests with 15 third-party warnings.
- The real v1.1 model produced a prediction and SHAP contributions. The contributions reconstructed the output within 0.00001.
- An isolated SQLite database stored the result and returned it through the history API.
- The first integration test assumed database contribution ordering. The test now compares feature values by name.
- A local browser submitted synthetic assessment values and displayed the live result and SHAP contributions.
- Browser checks also covered country filtering, performance, explainability and the disabled history state.
- Four frontend tests and the production build passed.
- Live PostgreSQL and browser history with persistence enabled remain unverified.

## Phase 15

All checks below passed locally.

| Check | Result |
| --- | --- |
| Python backend and ML | 36 passed, 15 third-party warnings |
| Frontend component tests | 6 passed |
| Dataset validator | 2 passed |
| Playwright with installed Chrome | 2 passed |
| Frontend production build | Passed |

Added source validation, missing-value and duplicate handling, saved ensemble probability checks, result rendering and pending-state tests. Playwright starts isolated local API and Vite servers, exercises a synthetic assessment and SHAP result, filters population estimates, and checks narrow-screen navigation.

The initial build failed because Vite configuration lacked Node type declarations. Added the declarations and reran the build successfully. A bundled Chromium download stalled, so the successful browser run used the installed Chrome channel.

### Reproduce

From the project root with the Python environment, model artifacts, datasets and frontend dependencies installed:

    .\.venv\Scripts\python.exe -m pytest backend/tests ml/tests -q
    node --test ml/tests/validate.test.mjs
    Set-Location frontend
    npm test
    npm run build
    npm run test:e2e

Playwright defaults to installed Chrome. To use its bundled Chromium instead, install it with `npx playwright install chromium` and set `$env:PLAYWRIGHT_BROWSER_CHANNEL = "chromium"` before running the end-to-end tests. Ports 5174 and 8765 must be available.

Live PostgreSQL and clinical validation remain unverified.

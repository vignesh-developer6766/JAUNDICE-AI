# Test results

Tests were run in the rebuild on Windows. These results describe local execution.

| Check | Result |
| --- | --- |
| Python backend and ML suite | 39 passed, 1 skipped |
| Live PostgreSQL integration | 1 passed separately against PostgreSQL 17.12 |
| ILPD validator tests (Node) | 2 passed |
| Frontend Vitest | 6 passed |
| Frontend TypeScript and Vite build | Passed |
| Playwright development journey | 2 passed |
| Playwright production-build journey | 2 passed |
| WHO dataset validation | 35,520 rows and 185 countries or areas checked |
| Python dependency consistency | Passed |
| Clean offline npm install with pinned manifest | Passed |
| EDA notebook | 4 code cells executed successfully |
| Original inventory hash comparison | 140 checked, 0 changed or missing |

The Python suite skips the PostgreSQL test without a test database URL. The separate integration runner starts a disposable PostgreSQL instance, runs that test and stops the server. The test exercises migrations, repeat imports, prediction, explanation and persisted history.

Browser journeys exercise assessment, explanation, saved history, model performance, population filters and narrow-screen presentation. The production journey uses the built frontend and local API.

## Commands

From the project root, use the project Python interpreter.

~~~powershell
.\.venv\Scripts\python.exe -m pytest backend/tests ml/tests
.\.venv\Scripts\python.exe -m pip check
cd tools\postgres
npm ci
npm test
~~~

From the frontend directory run `npm test`, `npm run build`, `npm run test:e2e` and `npm run test:production`.

Docker and hosted deployment checks were not run. Hosted GitHub Actions (`Functional tests`) passed on `rebuild-deployment` (run [52562367941](https://github.com/vignesh-developer6766/JAUNDICE-AI/actions/runs/52562367941), commit `a594812`).


## Resolved failures

An earlier test pass found two failures caused by a missing grouping module. The module was added and the full Python suite passed on the final run. The final Python run emitted third-party deprecation warnings.

Run the ILPD validator tests with `node --test ml/tests/validate.test.mjs` from the root. WHO validation can be rerun without replacing the stored report by calling `mortality_data.validate.validate()`.

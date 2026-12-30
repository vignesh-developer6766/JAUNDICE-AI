# Deployment readiness report

## Verdict

**Local production-preview verification and hosted GitHub Actions CI passed. Hosted deployment remains BLOCKED.** No public deployment URL exists from this work. Docker image builds and container execution were not possible because Docker and Podman were unavailable on Windows and in the available Ubuntu WSL distribution.

## Architecture

The intended container deployment has a React production build served by Nginx, which proxies /api and /health to FastAPI. FastAPI loads the versioned model and uses PostgreSQL for imported WHO aggregates and optional prediction history. The Compose definition connects the three services. The Render blueprint describes corresponding hosted services.

Local browser verification used a Vite production preview and real FastAPI with a disposable SQLite database. Separate integration tests used a real PostgreSQL 17.12 server. Linux runtime checks used native Python 3.12.16 and Node.js 24.16.0 in Ubuntu WSL.

## Results

| Check | Status | Evidence |
| --- | --- | --- |
| Dockerfile functional inspection | PASSED | Backend copies model/data and starts migrations, import and API; frontend builds static assets and serves via Nginx |
| Compose and Render YAML syntax | PASSED | Parsed locally with PyYAML |
| Docker image build | BLOCKED | Docker CLI/runtime unavailable |
| Container startup, health, network and logs | NOT RUN | No container was started |
| Workflow YAML syntax | PASSED | Parsed locally |
| CI dependency checks and JUnit reporting | PASSED | pip check, npm ls, pytest, Vitest and Playwright report commands ran locally |
| GitHub Actions run | PASSED | Run [52562367941](https://github.com/vignesh-developer6766/JAUNDICE-AI/actions/runs/52562367941) on `rebuild-deployment` (`a594812`) passed all steps on `ubuntu-latest` (2026-12-29) |
| PostgreSQL migrations and connectivity | PASSED | Live PostgreSQL 17.12 integration test |
| Repeat import and prediction persistence/retrieval | PASSED | Live integration test |
| Indexes, rollback and connection release | PASSED | Assertions against live PostgreSQL |
| PostgreSQL backup and restore execution | NOT RUN | Client tools unavailable; procedures documented separately |
| Linux Python dependency installation | PASSED | Python 3.12.16, 63 packages, dependency consistency check passed |
| Linux backend startup and API | PASSED | Real migration, import, model inference, SHAP, retrieval, health and error response |
| Linux frontend install and production build | PASSED | Node.js 24.16.0, npm ci, TypeScript and Vite build |
| Local production-preview browser journey | PASSED | 2 Playwright tests, installed Chrome, real API and SQLite history |
| Browser console | PASSED | Journey asserted no console errors or uncaught page errors |
| Browser compatibility beyond installed Chrome | NOT RUN | No Firefox, WebKit or additional browser versions tested |
| Linux frontend and Linux backend together in a browser | NOT RUN | Linux runtime and build were checked separately |
| Cross-origin behavior | NOT RUN | Verified UI used same-origin proxying |
| Hosted backend and frontend | BLOCKED | Hosting account and deployment authorization unavailable |
| Security assessment | NOT RUN | No security assessment was performed |

## Production API evidence

Linux startup applied migrations and imported 35,520 WHO rows. The second import reported already_imported=true. Health, database health, model list, metrics, population summary and dashboard returned HTTP 200. A synthetic assessment returned HTTP 200, a probability of 0.4176305, experimental group Low and ten SHAP contributions. Retrieval and history returned 200. An invalid assessment returned 422.

The local production-preview browser test covered assessment, probability, experimental grouping, SHAP contributions, saved history, performance, population filters and narrow-screen navigation. Backend logs show successful real API requests and graceful shutdown.

Evidence is in [Linux runtime results](../reports/linux-runtime/runtime-results.json), [Linux backend log](../reports/linux-runtime/backend.log), [local preview browser report](../reports/local-preview/browser.xml), and [local preview backend log](../reports/local-preview/backend.log). Generated reports are local files.

## Screenshots

Captured from the local production preview using synthetic assessment inputs.

- [Dashboard](deployment_screenshots/dashboard.png)
- [Classification and SHAP](deployment_screenshots/classification.png)
- [Model performance](deployment_screenshots/performance.png)
- [Population filters](deployment_screenshots/population.png)

## Findings and known issues

The first browser console assertion failed on a missing favicon. An icon was added and both browser journeys passed on rerun. The first standalone preview runner also hit a Windows temporary-file cleanup error. It now shuts the API down gracefully and the rerun exited successfully.

The Linux npm installation printed a warning reporting 8 vulnerabilities. This warning was not investigated. A security assessment has status NOT RUN.

The classification grouping is experimental and has no validated clinical meaning. The prototype has no established clinical validation. Docker and hosted deployment behavior remain unverified.

## Remaining tasks

- Run the Compose build and startup on a machine with Docker, then inspect service health and logs.
- Deploy the blueprint through an authorized hosting account and verify the hosted PostgreSQL connection, public URLs and browser journey.
- Execute and verify backup and restoration against a designated test database.
- Complete any required independent security and clinical assessments before production use.

No external hosting credentials were supplied and no hosted services were created. Exact public deployment URLs are unavailable. Hosted GitHub Actions (`Functional tests`) passed on `rebuild-deployment`:

- [Run 52562367941](https://github.com/vignesh-developer6766/JAUNDICE-AI/actions/runs/52562367941) (`a594812`, 2026-12-29T16:20:14Z to 16:23:27Z): Python dependencies, Python tests, PostgreSQL integration, frontend dependencies, dataset and frontend tests, TypeScript/production build, Playwright browser tests, and report upload all succeeded.
- Earlier runs `52562212387` (`a8e613d`) and `52562158118` (`0adfe9b`) on `rebuild-deployment` also succeeded.


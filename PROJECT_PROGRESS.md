# JAUNDICE AI rebuild progress

Work is in D:/JAUNDICE-AI-REBUILD. The reference project at D:/JAUNDICE-AI was preserved. The user authorized continuing through all phases without individual approvals.

| Phase | Status | Evidence |
| --- | --- | --- |
| 0 · Audit | Completed with paper limitation | docs/existing_project_audit.md, inventory and paper analysis |
| 1 · Setup | Completed | Independent Python environment, pinned dependencies, frontend lockfile |
| 2 · Data | Completed | Raw snapshots, provenance, checksums and WHO validation |
| 3 · EDA | Completed | ml/notebooks/ilpd_eda.ipynb and training-only preprocessing |
| 4 · Training | Completed | ml/artifacts/models/rebuild-v1, five-fold training validation |
| 5 · Evaluation | Completed | ml/reports/evaluation_rebuild-v1, metrics and plots |
| 6 · Registry and SHAP | Completed | Version metadata, hashes, cards, background, explanation reports |
| 7 · Population analytics | Completed | WHO cirrhosis processing and independent aggregate APIs |
| 8 · Backend | Completed | Typed FastAPI routes, prediction, explanation and error responses |
| 9 · PostgreSQL | Completed locally | Alembic migrations, imports, optional history and live integration test |
| 10 · Frontend | Completed | Responsive React dashboard, assessment, results, model and population views |
| 11 · Integration | Completed locally | Real API browser journeys against development and production builds |
| 12 · Testing | Completed locally | Python, frontend, data, PostgreSQL and browser tests |
| 13 · Deployment and docs | CI passed; Docker/hosting unverified | Dockerfiles, Compose, Render blueprint and guides; GitHub Actions passed (`rebuild-deployment`); Docker and hosted deployment remain untested |

## Main changes

- Reorganized backend modules, database models, repositories, schemas, services and migrations.
- Added versioned training artifacts, registry, model cards, experimental grouping and SHAP outputs.
- Organized ILPD and WHO data under data, preserving provenance and independent workflows.
- Updated frontend views, API integration, tests and production build configuration.
- Added the local PostgreSQL integration runner, deployment manifests, CI workflow and documentation.

## Created and changed files

[Rebuild file inventory](docs/rebuild_file_inventory.csv) lists file paths, hashes and comparisons with the reference inventory. New paths can include files reorganized from the reference. Environment caches, generated builds and local databases are excluded.

## Verification

See [test results](docs/test_results.md). The final reference inventory check found zero changed or missing files among the 140 inventoried files. The inventory excludes environment caches, Git internals and historical backups.

## Remaining limitations

The original conference PDF was unavailable. Exact paper replication is unverified. The prototype has no clinical validation or external dataset validation. Docker images and the Render blueprint have not been deployed or tested on hosting. The `rebuild-deployment` branch has been pushed to GitHub and hosted GitHub Actions passed (see [deployment readiness report](docs/deployment_readiness_report.md)).


## Test failures and fixes

Two earlier Python test failures were traced to the missing grouping module and corrected. The final suite passed with one PostgreSQL test skipped in the default run; that test passed separately against PostgreSQL. See the test report for counts and warnings.

## Deployment readiness follow-up

See [deployment readiness report](docs/deployment_readiness_report.md) for Linux runtime, local browser, PostgreSQL and hosted CI verification. Docker and hosted deployment remain blocked or unrun.

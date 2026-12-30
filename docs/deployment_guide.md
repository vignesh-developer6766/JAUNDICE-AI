# Deployment guide

## Local production preview

Build the frontend with `npm run build` in `frontend`. Run the API from the project root with Uvicorn. Use `npm run preview` in the frontend directory. The Vite proxy configuration connects the preview to the local API. The production browser test starts and stops its own services.

## Containers

The repository includes backend and frontend Dockerfiles and a Compose definition. Copy `.env.example` to a local `.env` and provide matching PostgreSQL credentials and database URL. Keep the file local. Then run:

~~~powershell
docker compose build
docker compose up
~~~

The backend runs migrations and imports the bundled research records at startup. The frontend serves the built application and proxies API requests to the backend. Check `/health` and `/health/database` after startup. Stop services with `docker compose down`. A named database volume persists across stops.

Docker was unavailable during verification, so image builds and Compose startup remain untested.

## Render

`render.yaml` provides a blueprint for a backend, frontend and PostgreSQL database. Review the service settings and environment variables in the hosting account before deployment. The blueprint has not been deployed or billed. Confirm model loading, migrations, API responses and browser flows after a deployment.

## PostgreSQL integration test

The isolated local integration runner uses an embedded PostgreSQL distribution and stops its server when the test finishes. From `tools/postgres`, run `npm ci` and `npm test`. See the runner and test for environment requirements. This test was run successfully on Windows.


## Readiness verification

See the [readiness report](deployment_readiness_report.md) and [database operations](production_database_operations.md). To repeat the local production-preview browser journey from the project root, run:

~~~powershell
.\.venv\Scripts\python.exe -m scripts.run_readiness_browser --output-dir reports/local-preview --screenshots docs/deployment_screenshots
~~~

## Free Public Hosting Stack (Current)
- **Frontend (live):** Netlify Free at `https://jaundice-ai.netlify.app` via `netlify.toml` (auto-deploys from `rebuild-deployment`).
- **Backend (ready to deploy):** Hugging Face Spaces Free Docker SDK (**2 vCPU / 16 GB RAM**, port `7860`) via `docker/hf.Dockerfile`.
- **Database (ready to connect):** Neon Free PostgreSQL (permanent free tier, no credit card) or built-in SQLite when `PREDICTION_HISTORY_ENABLED=false`.
- See [free_hosting_guide.md](free_hosting_guide.md) for step-by-step instructions.

> Earlier Docker Compose verification note above is superseded by GitHub Actions [run 52776953882](https://github.com/vignesh-developer6766/JAUNDICE-AI/actions/runs/52776953882), which built and verified all three containers (`db`, `backend`, `frontend`) on `ubuntu-latest`.

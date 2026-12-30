# Free Hosting Guide (No Credit Card Required)

This guide deploys **JAUNDICE AI** using 100% free tiers with no payment details:

- **Frontend:** Netlify Free (`netlify.toml`, `frontend/dist`)
- **Backend:** Hugging Face Spaces Free CPU Basic (`docker/hf.Dockerfile`, 2 vCPU / 16 GB RAM, port `7860`)
- **Database:** **Neon Free PostgreSQL** (recommended, permanent free tier) or **built-in SQLite** (zero setup when `PREDICTION_HISTORY_ENABLED=false`)

Existing Docker Compose, `docker/backend.Dockerfile`, `docker/frontend.Dockerfile`, and `render.yaml` remain preserved.

## 1. Database (Phase 4) — Neon Free PostgreSQL (Recommended)

1. Sign in at https://neon.tech (no credit card required).
2. Create a free project (e.g. `jaundice-ai-research`).
3. Copy the PostgreSQL connection string (`postgresql://...`).
   - Do **not** commit this URL to GitHub or put it in frontend code.
   - `backend/app/core/settings.py` automatically normalizes `postgres://` and `postgresql://` to `postgresql+psycopg://`.
4. *(Alternative)* Skip creating an external DB and leave `DATABASE_URL` unset. The backend automatically creates SQLite at `/app/backend/data/jaundice_dev.sqlite3`, applies Alembic migrations, and seeds the bundled 35,520 WHO mortality rows on startup.

## 2. Backend (Phase 3) — Hugging Face Spaces (Docker SDK)

1. Sign in at https://huggingface.co (no credit card required).
2. Click **New Space**:
   - **Space name:** e.g. `jaundice-ai-api`
   - **SDK:** **Docker** (Blank template)
   - **Hardware:** **CPU basic (Free)** — 2 vCPU, 16 GB RAM
   - **Visibility:** Public
3. In the Space's **Settings → Variables and secrets**:
   - Secret `DATABASE_URL` = your Neon PostgreSQL connection string *(optional; omit for SQLite)*
   - Variable `MODEL_VERSION` = `rebuild-v1`
   - Variable `PREDICTION_HISTORY_ENABLED` = `false`
4. Push this repository's contents to the Space (with `docker/hf.Dockerfile` copied as `Dockerfile` at the Space root, and the Space `README.md` containing):

```yaml
---
title: JAUNDICE AI API
emoji: "\U0001F9EA"
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
---
```

5. Wait for the Space build and startup. On first boot it runs:
   - `alembic -c backend/alembic.ini upgrade head`
   - `python -m backend.app.db_repository` (seeds 35,520 WHO rows)
   - `uvicorn backend.app.main:app --host 0.0.0.0 --port 7860`
6. Note your public Space URL, e.g. `https://<username>-jaundice-ai-api.hf.space`, and verify:
   - `GET /health`
   - `GET /health/database`
   - `GET /api/v1/models`
   - `GET /api/v1/population/summary`

## 3. Frontend (Phase 2) — Netlify Free

1. Sign in at https://app.netlify.com (no credit card required).
2. Click **Add new site → Import an existing project → GitHub**.
3. Select `vignesh-developer6766/JAUNDICE-AI`, branch `rebuild-deployment`.
4. Confirm Netlify reads `netlify.toml`:
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **Deploy site**.
6. Once you have the real backend Space URL, uncomment the two `[[redirects]]` proxy rules in `netlify.toml`, replace `<YOUR-BACKEND-HOST>` with your real Space host (without `https://`), commit, and push to `rebuild-deployment`.

## Research Disclaimer

This is an experimental research prototype. The ILPD model performs binary liver-patient classification (not individual mortality prediction). `Low`, `Moderate`, and `High` probability groups are experimental and are **not** clinically validated jaundice severity grades. Population mortality analytics are separate from individual patient classification.

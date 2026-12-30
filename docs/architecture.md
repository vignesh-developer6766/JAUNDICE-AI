# System Architecture — JAUVI HEALTH

## Current Baseline (JAUNDICE AI Rebuild)

```text
Browser (React 19 + TS + Vite 6 + Tailwind v4 + Recharts)
   │  Relative /api/v1 (HTML-fallback guard + AppErrorBoundary)
   ▼
Proxy / Hosting Edge (Netlify Free / Nginx in Docker Compose)
   │
   ▼
FastAPI Backend (backend/app/)
   ├── api/analytics.py        (WHO cirrhosis aggregates)
   ├── main.py                 (Health, models, metrics, ILPD predictions, SHAP, history)
   ├── services/assessment.py  (Prediction timestamping & formatting)
   ├── repositories/research.py (SQLAlchemy persistence)
   └── core/settings.py        (DATABASE_URL normalization, feature flags)
   │
   ├──► ML Registry (ml/src/models/registry.py)
   │      ├── rebuild-v1: LR, RF, XGBoost, weighted ensemble (0.34/0.33/0.33)
   │      └── SHAP permutation explainer (background.npy)
   │
   └──► Database (SQLAlchemy 2.0 + Alembic)
          ├── PostgreSQL (psycopg v3 — CI, Docker, Neon)
          └── SQLite fallback (local dev / read-only demo)
```

## Target Modular Architecture (10 Modules)

- **Frontend (`frontend/src/`):**
  - `components/brand/` — Original *Vision of Care* SVG logo suite.
  - `components/layout/` — Role-aware 10-module navigation shell + Simple/Professional mode context.
  - `features/auth/` — Module 1 (Supabase Auth / session / RBAC guards).
  - `features/intelligence/` — Module 2 (Global world map + WHO/CDC/UNICEF sourced cards).
  - `features/patients/` — Module 3 (Adult/child & newborn profile forms and records).
  - `features/camera/` — Module 4 (Live `getUserMedia`, ROI guides, quality gates, results).
  - `features/reports/` — Module 5 (Upload, OCR preview, manual edit & verify flow).
  - `features/assessment/` — Module 6 (Separate Adult ILPD+SHAP and Neonatal guideline flows).
  - `features/monitoring/` — Module 7 (Timeline, Recharts lab trends, alerts, newborn tracking).
  - `features/assistant/` — Module 8 (Cited Q&A / RAG chat + multilingual toggle).
  - `features/portal/` — Module 9 (Doctor, Nurse, Hospital, Researcher workspaces).
  - `features/admin/` — Module 10 (Admin RBAC/audit, model monitoring, PDF/CSV export).

- **Backend (`backend/app/`):**
  - Keep existing endpoints backward-compatible (`/health`, `/health/database`, `/api/v1/models*`, `/api/v1/predictions*`, `/api/v1/explanations*`, `/api/v1/population/*`, `/api/v1/analytics/*`).
  - Add isolated routers per domain: `auth`, `patients`, `newborns`, `camera`, `reports`, `neonatal`, `monitoring`, `assistant`, `portal`, `admin`.
  - Add explicit RBAC dependency (`require_role(...)`) on every non-public route before enabling PHI storage.
  - Separate ML services by clinical task: Adult ILPD (`ml/src/`), Computer Vision (`cv/`), OCR (`ocr/`), Neonatal guideline engine (`clinical/neonatal.py`), and RAG Assistant (`assistant/`).

## Separation of Concerns
- **Individual classification ≠ Population mortality:** Adult ILPD outputs are never combined with WHO cirrhosis mortality aggregates.
- **Adult ML ≠ Neonatal care:** Adult ILPD models are strictly forbidden in newborn workflows.
- **Experimental screening ≠ Diagnosis:** Camera screening produces visual observations and quality scores only — never serum bilirubin estimates.

## Data-Flow & Sequence Overview (v2)

```mermaid
flowchart LR
    U[User / Patient / Caregiver / Clinician] --> FE[React + TS + Vite UI]
    FE --> |"/api/v1/*"| API[FastAPI Backend]
    API --> AUTH[Auth & 7-Role RBAC]
    API --> ML["Adult ILPD + SHAP (rebuild-v1)"]
    API --> WHO[WHO Cirrhosis Aggregates]
    API --> DB[(PostgreSQL / SQLite)]
    FE --> CAM["Local Camera Canvas (ephemeral)"]
    FE --> RS[JAUVI Reliability Scorecard]
```

```mermaid
sequenceDiagram
    participant User
    participant UI as Frontend (JAUVI HEALTH)
    participant API as FastAPI Backend
    participant ML as ILPD + SHAP
    User->>UI: Select Adult or Newborn workflow
    alt Newborn
        UI->>User: Separate AAP 2022 checklist (never adult ILPD)
    else Adult
        User->>UI: Submit 10 verified ILPD features
        UI->>API: POST /api/v1/predictions
        API->>ML: Predict + SHAP permutation contributions
        ML-->>API: Probability, experimental group, 10 SHAP values
        API-->>UI: JSON response (no auto-history unless enabled)
        UI-->>User: Result + Reliability Scorecard + Disclaimer
    end
```

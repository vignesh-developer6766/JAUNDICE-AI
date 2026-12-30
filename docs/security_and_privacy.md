# Security & Privacy Design — JAUVI HEALTH

## 1. Current Baseline Security Audit
- **Secrets:** No API keys, passwords, or database credentials committed to Git. `.env` excluded from Git and Docker context.
- **TLS / Git:** Full certificate verification enforced (no `http.sslVerify=false`).
- **Frontend:** `netlify.toml` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`. No DB credentials in frontend code.
- **History Guard:** `PREDICTION_HISTORY_ENABLED=false` by default until authentication and authorization are active.
- **Known Gap:** Existing FastAPI endpoints currently have **no authentication or RBAC**. Patient/newborn/report/camera endpoints **must not** be exposed publicly until auth + RBAC + ownership checks are implemented in Phase 3.

## 2. Authentication & Role-Based Access Control (Phase 3)
- **Provider:** Supabase Auth (JWT access tokens verified server-side on every protected FastAPI route).
- **Roles:** `general_public`, `patient`, `doctor`, `nurse`, `researcher`, `administrator`.
- **Principle of least privilege:**
  - Patients see only their own profiles, reports, screenings, and assessments.
  - Doctors/nurses access only authorized/assigned patient records.
  - Researchers receive **de-identified aggregate datasets only** (never PII or raw names/contacts).
  - Administrators manage roles, system health, and audit logs (minimal PHI exposure).

## 3. Data Privacy & Consent Controls
- **Minimal collection:** Do not persist raw camera images or uploaded PDFs without explicit, revocable consent.
- **Retention:** Define configurable retention/deletion controls for predictions, reports, and camera metadata.
- **Audit logging:** Record actor ID, role, action type, resource type, timestamp, and outcome — **never** log passwords, JWTs, or raw medical values.
- **File uploads (Module 5):** Validate MIME type + file magic bytes, enforce strict max file size (e.g., 10 MB), sanitize filenames, and process in temporary isolated directories.

## 4. Network & API Hardening
- HTTPS only on all public endpoints (Netlify, Hugging Face Spaces, Neon).
- Strict CORS allow-list when direct cross-origin requests are enabled.
- Pydantic v2 `strict=True`, `extra='forbid'`, `allow_inf_nan=False` on all request payloads.
- Rate limiting on auth, OCR, camera, and assistant endpoints before public production use.

# Database design

The application uses SQLAlchemy and Alembic. PostgreSQL was verified with a disposable local PostgreSQL 17.12 instance. SQLite supports local development and tests.

| Entity | Purpose |
| --- | --- |
| model_versions | Registered model versions and metadata |
| model_metrics | Metrics by model and evaluation split |
| countries | Country identifiers and names |
| population_statistics | WHO country, year, age and sex slices |
| data_imports | Import provenance and status |
| predictions | Optional prediction outputs, timestamp and version |
| prediction_explanations | Feature contributions for a saved prediction |
| audit_events | Minimal application event records |

The second migration adds import and audit records and grouping support. Imports are repeatable. History supports pagination and date filters. Raw patient inputs are not saved. Before using any persistent environment, establish appropriate retention and governance for stored outputs.

## Planned JAUVI HEALTH Schema Extensions (Phase 3+)

All new tables use SQLAlchemy 2.0, Alembic migrations, strict foreign keys, UTC timestamps, and RBAC ownership scoping.

| Table | Purpose | Key Constraints / Notes |
| --- | --- | --- |
| `users` | Authenticated user metadata (linked to Supabase Auth UUID) | Unique email, `is_active` |
| `roles` | Role definitions (`general_public`, `patient`, `doctor`, `nurse`, `researcher`, `administrator`) | Unique role key |
| `user_roles` | User-to-role assignment | Composite PK `(user_id, role_id)` |
| `patient_profiles` | Adult/child profiles (owner, demographics, history, medications) | FK `owner_user_id`, soft-delete & consent fields |
| `newborn_profiles` | Newborn records (birth date/time, gestational age, birth/current weight, mother's blood group, feeding, phototherapy) | FK `patient_id` or `guardian_user_id` |
| `medical_reports` | Uploaded lab report metadata, extraction status, verified flag | No auto-overwrite; raw file stored only with consent |
| `lab_measurements` | Structured verified values (bilirubin, ALT, AST, ALP, GGT, albumin, INR, creatinine, CBC) | FK `report_id`, explicit unit & report date |
| `camera_screenings` | Region, image-quality score, lighting warning, non-diagnostic observations | Derived metadata only by default (ephemeral frames) |
| `ai_assessments` | Adult ILPD or Neonatal guideline assessments (linked to model/guideline version) | Separate `workflow_type` enum |
| `monitoring_alerts` | Abnormal values, significant deltas, missed follow-ups, ack status | Human-review only; never prescribes treatment |
| `follow_up_records` | Scheduled follow-ups and reminders | FK `patient_id`, assigned clinician |
| `doctor_observations` | Clinician notes and entered treatment history | Authorized roles only (`doctor`, `nurse`) |
| `audit_logs` | Security & compliance event trail (actor, action, resource, timestamp) | Never logs passwords, tokens, or raw PHI |
| `research_datasets` | Versioned de-identified dataset provenance & checksums | Researcher access limited to aggregates |



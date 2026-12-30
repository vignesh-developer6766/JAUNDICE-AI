# JAUVI HEALTH — Master Plan

**Tagline:** *See the Signs. Understand the Risk. Take Action.* *(updated v2 tagline; previous: "A Clearer Path to Better Liver Health.")*
**Workspace:** `D:\JAUNDICE-AI-REBUILD` (branch `rebuild-deployment`)
**Original Preserved Project:** `D:\JAUNDICE-AI` (untouched)
**Status:** Phase 1 complete — Architecture & documentation baseline. Awaiting approval for Phase 2.

> **Important Disclaimer:** JAUVI HEALTH is an experimental research and healthcare awareness platform. It is **not** clinically validated and is **not** a medical diagnostic replacement.

## Vision & Branding
- **Concept:** *Vision of Care* — original SVG artwork combining an abstract eye (visual screening), soft gold circle (jaundice awareness), and deep teal curve (protective healthcare).
- **Palette:** Deep Teal `#087F8C`, Soft Gold `#E9B949`, Dark Navy `#142B45`, White `#FFFFFF`.
- **Naming note:** Preliminary web search found no exact match for `JAUVI HEALTH`, though adjacent names exist (`Aayuvi`, `Jiva Health`, `Jio Health`, `Jivi`). Formal Class 9 / Class 44 trademark review is required before claiming legal uniqueness.

## Exactly Ten Main Modules

| # | Module | Key Capabilities | Status |
| --- | --- | --- | --- |
| 1 | **Smart Access & Personalized UX** | Auth (Supabase), RBAC (6 roles), profile, Simple vs. Professional mode | Planned (Phase 3) |
| 2 | **Global Jaundice Intelligence** | WHO cirrhosis mortality (35,520 rows / 185 countries), world map, adult/neonatal awareness with source/date | Partial (WHO live locally) |
| 3 | **Smart Patient & Newborn Registration** | Adult/child profiles, newborn profiles (birth time, gestational age, mother's blood group, feeding, phototherapy) | Planned (Phase 3) |
| 4 | **Multi-Region Camera Screening** | Live `getUserMedia` camera, 6 body regions (eyes primary), quality checks, experimental color analysis | Planned (Phase 5) |
| 5 | **Smart Medical Report Scanner** | PDF/JPG/PNG upload, OCR for 11 lab parameters, units/date, editable verification before save | Planned (Phase 6) |
| 6 | **Intelligent AI Risk Assessment** | Separate Adult ILPD+SHAP workflow and Neonatal guideline workflow (never mix models) | Partial (Adult ILPD complete) |
| 7 | **Patient Monitoring & Early Alerts** | Timeline, lab trends, abnormal-delta alerts, follow-up reminders, newborn tracking | Planned (Phase 8) |
| 8 | **AI Health Assistant & Education** | Verified medical knowledge base, RAG with citations, multilingual support, strict guardrails | Planned (Phase 9) |
| 9 | **Healthcare Management Portal** | Doctor, Nurse, Hospital, and de-identified Researcher views with strict RBAC | Planned (Phase 10) |
| 10 | **Admin, Analytics & Research Intel** | User/role/audit management, model/drift monitoring, aggregate stats, PDF/CSV exports | Partial (Metrics + WHO APIs) |

## Roles
1. General Public
2. Patient
3. Doctor
4. Nurse
5. Researcher *(de-identified aggregates only)*
6. Administrator

## Implementation Roadmap
- **Phase 0:** Existing-project audit *(completed)*
- **Phase 1:** Architecture & requirements documentation *(completed)*
- **Phase 2:** Brand SVG logo suite, design tokens, 10-module navigation shell, Simple/Professional mode
- **Phase 3:** Auth/RBAC, DB migrations, Patient & Newborn registration
- **Phase 4:** Global Jaundice Intelligence Dashboard (world map + sourced statistics)
- **Phase 5:** Live multi-region Camera Screening (OpenCV quality + non-diagnostic color analysis)
- **Phase 6:** Smart Medical Report Scanner (OCR + user verification)
- **Phase 7:** Dual AI Assessment (preserve adult ILPD+SHAP; add neonatal guideline engine)
- **Phase 8:** Patient Monitoring & Early Alert System
- **Phase 9:** AI Health Assistant & Education (RAG + citations + multilingual)
- **Phase 10:** Doctor, Nurse, Hospital & Researcher Portal
- **Phase 11:** Administration, Analytics & Research Intelligence (exports, audit logs)
- **Phase 12:** Full-stack integration & regression suite
- **Phase 13:** Security, privacy & safety testing
- **Phase 14:** Free-tier deployment & live public verification

## Guiding Constraints
- Preserve all existing working ILPD models (`rebuild-v1`, `v1.1`), WHO mortality data, backend routes, and passing tests.
- Free hosting only (no credit card / no paid upgrades): Netlify Free (frontend), Hugging Face Spaces Free Docker (backend, 16 GB RAM), Neon Free PostgreSQL or built-in SQLite (database).
- Never invent statistics, clinical accuracy figures, or deployment URLs.

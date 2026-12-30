# Testing Report — JAUVI HEALTH Baseline

This report records **actually executed** test results only. Future module tests will be added after each implementation phase.

## Latest Executed Results (Commit `c6ff598` / Baseline `bc721d2`)

| Suite | Environment | Result | Evidence |
| --- | --- | --- | --- |
| Python backend & ML (`pytest`) | Windows local & GitHub Actions `ubuntu-latest` | **39 passed, 1 skipped** (PG skipped without URL) | [Functional tests run 52776953504](https://github.com/vignesh-developer6766/JAUNDICE-AI/actions/runs/52776953504) |
| Live PostgreSQL integration | PostgreSQL 17.12 / GitHub Actions | **1 passed separately** | Run `52776953504` |
| ILPD validator tests (Node) | `node --test ml/tests/validate.test.mjs` | **2 passed** | Run `52776953504` |
| Frontend unit tests (`Vitest`) | Local Windows (`c6ff598`) | **6 passed (6)** (3 files) | `result.test.tsx`, `history.test.tsx`, `assessment.test.tsx` |
| TypeScript & Vite build | Local Windows (`c6ff598`) & Netlify | **Passed** | `dist/assets/index-C9GLeID3.js` |
| Playwright E2E (dev + prod) | GitHub Actions `ubuntu-latest` | **4 passed** (2 dev + 2 prod) | Run `52776953504` |
| Docker Compose verification | GitHub Actions `ubuntu-latest` (`bc721d2`) | **Passed** | [Docker verify run 52776953882](https://github.com/vignesh-developer6766/JAUNDICE-AI/actions/runs/52776953882) |
| Live Netlify frontend | `https://jaundice-ai.netlify.app` (`c6ff598`) | **Passed** | Renders cleanly, `API Offline`, 0 console errors |
| Reference project integrity | `D:\JAUNDICE-AI` | **140/140 unchanged** | Verified untouched |

## Pending Tests (Not Yet Implemented / Executed)
- Live Hugging Face Spaces backend public verification (awaiting Space deployment).
- Auth/RBAC, patient/newborn profiles, camera quality/CV, OCR extraction, neonatal guideline engine, monitoring alerts, RAG assistant, healthcare portal, admin console, PDF/CSV exports (to be built & tested in Phases 3–13).

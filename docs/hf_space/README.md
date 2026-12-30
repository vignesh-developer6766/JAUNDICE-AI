---
title: JAUVI HEALTH API
emoji: "\U0001F9EA"
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
---

# JAUVI HEALTH — FastAPI Research Backend

Experimental research prototype (`rebuild-v1` ILPD binary classifier + SHAP + WHO Global Health Estimates 2023).

- **Health check:** `GET /health`
- **Database health:** `GET /health/database`
- **API docs:** `GET /docs`
- **Prediction:** `POST /api/v1/predictions`
- **Disclaimer:** Not clinically validated; not a medical diagnostic replacement. Adult ILPD models are never applied to newborns.

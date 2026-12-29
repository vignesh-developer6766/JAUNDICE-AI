# API documentation

FastAPI provides interactive documentation at `/docs` and the OpenAPI schema at `/openapi.json`.

| Route | Purpose |
| --- | --- |
| GET /health | Application and model availability |
| GET /health/database | Database connectivity when configured |
| GET /api/v1/models | Registered model information |
| GET /api/v1/models/metrics | Held-out evaluation metrics |
| POST /api/v1/predictions | Classify a submitted ILPD feature record |
| POST /api/v1/predictions/explain | Return a prediction with feature contributions |
| GET /api/v1/predictions/history | Paginated output history when enabled |
| GET /api/v1/population/summary | Population summary |
| GET /api/v1/population/countries | Country breakdown |
| GET /api/v1/population/trends | Time series |
| GET /api/v1/population/age-distribution | Age breakdown |
| GET /api/v1/population/sex-distribution | Sex breakdown |
| GET /api/v1/population/asmr | Published age-standardized rates |
| GET /api/v1/analytics/dashboard | Combined population dashboard data |

Consult OpenAPI for request fields, query parameters and response schemas. Validation failures use a structured error response. Database-dependent operations report unavailability when the database is not configured. Existing analytics and model routes remain available for compatibility.


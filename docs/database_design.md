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


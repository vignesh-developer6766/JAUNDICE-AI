# Testing strategy

The rebuild uses layered functional tests. [Test results](test_results.md) records the checks actually run.

- Data tests verify ILPD schema, mapping, deduplication, split reproducibility and WHO slice consistency.
- ML tests cover preprocessing, model metadata, predictions, metrics and SHAP additivity.
- API tests exercise validation, health, prediction, explanation, analytics and error responses.
- Database tests cover migrations, imports and history. The separate PostgreSQL runner provides a real database for integration.
- Frontend tests cover assessment, results and history. Playwright exercises real API journeys against development and production builds.
- Deployment verification should include container startup, database migrations and an end-to-end browser journey in the intended hosting environment. Those hosting checks remain pending.


# Technical decisions

These are provisional engineering choices derived from the brief.

- Use React with TypeScript for the dashboard and FastAPI for the API.
- Keep ILPD classification and population analytics independent.
- Package preprocessing and estimator together as a versioned artifact to preserve feature ordering.
- Fit preprocessing and any resampling only on training data.
- Load measured metrics from artifacts produced by the evaluation pipeline.
- Use PostgreSQL for production persistence. Avoid storing patient inputs by default.
- Use SHAP for supported estimators and document explanation units.
- Leave clinical risk bands disabled until validated.
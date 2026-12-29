# Research limitations

- ILPD contains 583 source rows and 570 unique rows after deduplication. Its small, geographically limited sample cannot establish generalizability.
- The target is the liver-patient label. It differs from a jaundice diagnosis. The dataset has no individual mortality or clinical severity outcome.
- Low, Moderate and High groupings are experimental probability tertiles fitted using training out-of-fold predictions. They have no validated clinical interpretation.
- Held-out evaluation uses one split from the same source. External validation, prospective testing, calibration and clinical utility studies remain outstanding.
- Input units follow provisional conventional interpretations. The source CSV does not encode units. Confirm units with an authoritative source before any clinical interpretation.
- SHAP contributions explain model behavior relative to a training background. They do not establish causation.
- WHO cirrhosis estimates describe a population cause of death. They cannot be joined to individual ILPD predictions. Estimates carry uncertainty and do not provide incident case counts.
- The supplied brief refers to a six-page conference paper. The PDF was unavailable, so its methodology and results remain unverified.
- Container builds and hosted deployment were not verified. Local production-build browser tests and PostgreSQL integration were verified.
- The frontend uses a same-origin development or production proxy. Configurable cross-origin access was not implemented.


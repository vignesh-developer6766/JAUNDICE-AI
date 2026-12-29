# Requirements analysis

Source: user-supplied project brief. Paper verification is pending.

## Functional requirements
- Accept the ten ILPD fields and return the predicted class, model probability, decision threshold and model version.
- Provide individual SHAP contributions when the loaded model supports them.
- Display measured evaluation metrics and model metadata from training artifacts.
- Provide separate descriptive population mortality views by country, year, age and sex where sourced data supports them.
- Provide a responsive React dashboard connected to a FastAPI service.
- Support PostgreSQL for approved persisted records and analytics.
- Provide a reproducible training and evaluation workflow, automated tests and deployment instructions.

## Acceptance boundaries
- ILPD classification probability is not an individual mortality probability.
- No clinical severity bands without a documented and validated policy.
- No invented data or metrics. Label demonstration data explicitly.
- Do not store patient inputs by default. Prediction history requires an agreed retention and access policy before use.
- Report unavailable models and data explicitly.
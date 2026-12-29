# Testing strategy

See docs/test_results.md for executed checks and remaining gaps.

## Model
Check dataset schema, duplicate handling, feature order, missing values, target mapping and reproducible splits. Ensure preprocessing and resampling are fitted on training data only. Verify artifact round trips, probabilities, SHAP output and evaluation metrics.

## API
Test root and health routes, valid and invalid submissions, missing fields, unavailable models, analytics filters and optional database persistence. Use isolated test data.

## Interface
Test navigation, form validation, loading and error states, result rendering and charts. Exercise the assessment and population filters through an end-to-end browser test when dependencies and data are available.

Record actual commands and outcomes in docs/test_results.md. Mark blocked tests explicitly.

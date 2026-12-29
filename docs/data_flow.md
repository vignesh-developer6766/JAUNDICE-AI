# Data flow

1. The assessment form collects ten ILPD fields.
2. The API validates types, finite numeric values and category values.
3. The saved pipeline transforms the inputs and returns a classification.
4. The explanation service computes contributions where supported.
5. The interface displays the result with its limitations.

Separately, sourced population aggregates are validated and loaded for descriptive queries. The API returns filtered aggregates to dashboard charts. Units and source metadata accompany the data.

Patient input persistence is disabled by default pending an agreed retention and access policy.
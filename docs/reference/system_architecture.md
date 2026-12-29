# System architecture

Provisional design based on the project brief. Paper review is pending.

```mermaid
flowchart LR
  UI[React dashboard] --> API[FastAPI]
  API --> ML[Versioned prediction service]
  ML --> ART[Preprocessing and model artifact]
  ML --> SHAP[SHAP explanation]
  API --> DB[(PostgreSQL)]
  API --> POP[Population analytics]
  POP --> DB
  TRAIN[Offline training and evaluation] --> ART
```

The dashboard submits ten validated ILPD features to the API. The prediction service applies the saved preprocessing and estimator. The response includes the class, classification probability, threshold, version and available SHAP contributions. A missing artifact produces an explicit unavailable response.

Population analytics reads separately sourced aggregate records. It never uses ILPD probabilities to estimate mortality. Filters apply to the available country, year, age and sex dimensions.

Training runs offline, records dataset provenance and split settings, and exports versioned artifacts and evaluation reports. Deployment will require a model artifact and sourced population data to enable these features.
# AI & ML Architecture — JAUVI HEALTH

## 1. Preserved Existing Models (Adult ILPD Binary Classification)

- **Active version:** `rebuild-v1` (legacy `v1.1` preserved intact).
- **Dataset:** Indian Liver Patient Dataset (ILPD), `data/ilpd/raw/ilpd.csv` (SHA-256 `84feac16488de5cf89bd22bd802c77f25841fe93e9ddd32355683e94d46c3425`).
- **Task:** Binary classification (`1` = liver patient, `0` = non-patient). **Not** individual mortality prediction.
- **Split:** Stratified 80:20 (`seed = 42`), `456` training rows, training-fold-only preprocessing & SMOTENC.
- **Models & 5-Fold Stratified Training-Only ROC-AUC (from `metadata.json`):**

| Model | Weight | Mean 5-Fold CV ROC-AUC | Std |
| --- | ---: | ---: | ---: |
| Logistic Regression (`C=10`) | `0.34` | `0.7024` | `0.0207` |
| Random Forest (`200 trees, depth 4`) | `0.33` | `0.7008` | `0.0494` |
| XGBoost (`300 trees, depth 5, lr 0.05`) | `0.33` | `0.6688` | `0.0529` |
| Weighted Ensemble | — | `0.6894` | `0.0423` |

- **Explainability:** SHAP permutation explainer (`ml/src/explain.py`) using 24 training background rows (`background.npy`), returning exact additivity-checked contributions for all 10 features.
- **Experimental Probability Groups:** `Low`, `Moderate`, and `High` derived from training out-of-fold tertiles (`ml/src/groupings.py`). **Not** clinically validated jaundice severity grades.

## 2. Planned Separate Prediction & Decision Services

Each task remains isolated with its own code, evaluation, and disclaimer:

1. **Adult Assessment Extension (Module 6A):**
   - Reuse `rebuild-v1` ensemble + optional Decision Tree baseline for interpretability comparison.
   - New lab markers (GGT, INR, Creatinine, Indirect Bilirubin) require a validated dataset before being used in ML inference; otherwise displayed purely as clinical input context.
2. **Neonatal Jaundice Workflow (Module 6B):**
   - **Never** runs the adult ILPD model on newborns.
   - Uses age in hours, gestational age, Total Serum Bilirubin (TSB), and documented risk factors against published neonatal guidelines (e.g., AAP 2022 hyperbilirubinemia guideline reference tables, clearly cited and labeled as informational — not an autonomous treatment directive).
3. **Computer Vision Screening (Module 4):**
   - Image quality gate + experimental color-space features (LAB/HSV/YCbCr) only.
   - **Never** outputs mg/dL bilirubin concentrations from raw RGB unless trained & externally validated on paired clinical TSB datasets.
4. **Medical Report OCR (Module 5):**
   - Extracts candidate parameter names, numeric values, units, and dates for human review and editing. Zero auto-overwrite of patient records.
5. **RAG Health Assistant (Module 8):**
   - Chunking → embedding / BM25 retrieval over curated medical references → grounded answer with source citations.
   - Hard refusal rules for autonomous diagnosis, medication prescribing, or unverified home remedies.

## 3. Discipline for Any New Model
1. Document dataset source, license, population, and label definition.
2. Prevent data leakage (all scalers, imputers, resamplers fit inside training folds).
3. Report real measured metrics only (never fabricate accuracy or confidence percentages).
4. Version artifacts with SHA-256 hashes, Python/package versions, and model cards.
5. Clearly label unvalidated models as **Research / Demonstration Mode**.

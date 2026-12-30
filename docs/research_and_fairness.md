# Research, Fairness & Explainable AI — JAUVI HEALTH

**Research Direction:** *Accessible, Explainable and Uncertainty-Aware Multimodal Jaundice Health Assessment.*
**Tagline:** *See the Signs. Understand the Risk. Take Action.*

> **Scientific Integrity Notice:** This document strictly separates **existing research**, **implemented features**, **proposed contributions**, and **experimentally evaluated results**. No unverified scientific discoveries or clinical validation claims are made here.

## Ten Core Research Dimensions

| ID | Dimension | Status | Current Evidence / Planned Study |
| --- | --- | --- | --- |
| A | Multi-region camera observation | Implemented (experimental) | `CameraScreening.tsx` supports eyes (primary), face, skin, palms, nails, tongue with ROI quality gates |
| B | Lighting robustness | Implemented (heuristic check) | Red/blue warm-cast detection & luminance/exposure clipping alerts; formal multi-illuminant calibration study proposed |
| C | Skin-pigmentation fairness | Proposed contribution | Evaluate false-positive/quality-rejection parity across diverse skin tones once consented clinical datasets are available |
| D | Cross-device consistency | Proposed contribution | Benchmark color-space variance across smartphone & webcam sensors with standardized color cards |
| E | Explainable AI (XAI) | Implemented & evaluated | SHAP permutation explainer on ILPD `rebuild-v1` (24 background rows, additivity verified) |
| F | Missing-data handling | Implemented (reporting) | `ReportScanner.tsx` highlights missing lab markers; ILPD model requires complete 10 inputs (`imputation` fit only inside CV folds) |
| G | Prediction uncertainty | Partially implemented | Experimental probability tertiles + **JAUVI Reliability Scorecard** (information completeness, NOT disease probability) |
| H | Age-specific assessment | Implemented (workflow separation) | Strict Adult ILPD vs. Neonatal AAP 2022 guideline checklist separation |
| I | Adult vs. newborn differences | Documented & enforced | Adult ILPD models are never executed on newborn inputs |
| J | Subgroup performance | Proposed contribution | Requires larger externally validated datasets (e.g., age, sex, ethnicity, gestational-age cohorts) |

## JAUVI Reliability Scorecard Specification

The **Reliability Scorecard** is an **information-quality and completeness indicator — NOT a probability of jaundice or clinical severity score**.

| Factor | Type | What It Measures |
| --- | --- | --- |
| Image quality & clarity | Camera (optional) | Resolution, luminance, under-/over-exposure, blur/sharpness |
| Lighting suitability | Camera (optional) | Warm/yellow ambient lighting cast warning |
| Lab information availability | Reports / Assessment | Count of verified liver-panel markers provided |
| Missing information | Reports / Assessment | Key fields absent for the chosen age workflow |
| Profile completeness | Profiles | Age, history, symptoms, and (for newborns) age in hours & gestational age |
| Model validation status | System | Explicitly reports **Research / Unvalidated** vs. **Guideline Reference** |

**Outcome Status:**
- **Assessable (Research Context):** Sufficient completeness and quality to explore model/reference output.
- **Inconclusive:** Missing critical inputs, poor image quality, warm lighting skew, or absent TSB in a newborn. Always explains *why* it is inconclusive.

## Existing vs. Proposed Contributions
- **Existing baseline:** Binary ILPD classifiers (`rebuild-v1`, 5-fold CV ROC-AUC: LR `0.702`, RF `0.701`, XGB `0.669`, Ensemble `0.689`), SHAP additivity checks, and WHO cirrhosis mortality analytics (`35,520` rows / `185` countries).
- **Proposed contributions (pending clinical ethics approval & paired TSB cohorts):** Lighting-robust sclera/skin normalization, skin-pigmentation fairness audits, cross-device sensor calibration, and calibrated uncertainty reporting.

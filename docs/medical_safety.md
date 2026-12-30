# Medical Safety & Clinical Governance — JAUVI HEALTH

## Classification & Intended Use
JAUVI HEALTH is a **research, educational, and healthcare awareness prototype**. It is **not** a certified medical device, **not** clinically validated, and **not** a substitute for professional medical diagnosis, monitoring, or treatment.

## Non-Negotiable Safety Boundaries

1. **Adult ILPD Model Limitations:**
   - Binary classifier (`liver patient` vs `non-patient`) trained on the public ILPD dataset (`570` deduplicated rows, `456` train rows).
   - Does **not** predict individual patient mortality or liver failure staging.
   - `Low` / `Moderate` / `High` groups are **experimental probability tertiles** — not validated clinical severity grades.
2. **Neonatal Jaundice Safety:**
   - Adult ILPD models must **never** be used on newborns.
   - Neonatal assessment requires age in hours, gestational age, Total Serum Bilirubin (TSB), and recognized clinical guidelines (e.g., AAP hyperbilirubinemia guidelines).
   - Any newborn showing yellowing, lethargy, poor feeding, high-pitched cry, or fever requires **prompt clinician evaluation**.
3. **Camera Screening Limitations:**
   - Phone/webcam RGB sensors and ambient lighting vary drastically across skin tones and environments.
   - Camera observations **cannot** measure serum bilirubin concentration.
   - A normal-looking photo **cannot** rule out jaundice.
4. **OCR Report Scanner Safety:**
   - Automated OCR can misread decimal points, units, or reference ranges.
   - Users **must** review and confirm extracted values before saving.
   - Existing patient records are never automatically overwritten.
5. **Monitoring & Alert Safety:**
   - Alerts highlight abnormal entered values, large deltas, or missed follow-ups for **human review**.
   - Alerts never independently prescribe treatment and must never delay urgent emergency care.
6. **AI Health Assistant Safety:**
   - Provides cited medical education only.
   - Refuses to diagnose independently, prescribe medication, or recommend unverified home remedies.
7. **Statistical Integrity:**
   - Global WHO cirrhosis mortality aggregates are strictly separated from individual patient assessments.
   - Every displayed statistic carries its source, publication year/date, geographic coverage, and population definition.
   - No fabricated metrics, accuracy percentages, or clinical evidence.

## Urgent Care Guidance
Always surface a clear reminder to seek immediate medical care for red-flag symptoms (confusion, severe abdominal pain, vomiting blood, black stools, high fever, rapid worsening yellowing, or newborn feeding/alertness changes).

## Labeling Standard
Every user-facing feature must visibly distinguish:
- **Clinically established measurement** (e.g., verified lab TSB / LFT)
- **Validated guideline reference** (e.g., cited published guideline)
- **Research model** (e.g., ILPD ensemble + SHAP)
- **Experimental / Demonstration feature** (e.g., camera color analysis, tertile probability groups)

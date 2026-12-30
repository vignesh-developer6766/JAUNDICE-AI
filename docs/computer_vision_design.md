# Computer Vision Design — Module 4 (Camera Screening)

> **Critical Safety Rule:** Camera-based visual observation **cannot** diagnose jaundice, **cannot** measure serum bilirubin (mg/dL), and a normal-looking image **cannot** rule out jaundice. For newborns, camera screening must **never** replace appropriate bilirubin measurement (TcB/TSB).

## Supported Observation Regions
1. **Eyes (sclera)** — *primary observation region*
2. **Face**
3. **Skin** (forearm / sternum)
4. **Palms**
5. **Nails** *(optional)*
6. **Tongue / oral region** *(optional)*

## End-to-End Camera Workflow
1. Request live browser camera permission via `navigator.mediaDevices.getUserMedia` (no static image substitution).
2. Display live preview with region-specific overlay guide (mirroring for front camera).
3. Allow user to select body region.
4. Capture a single frame onto an offscreen canvas after readiness prompt.
5. Run **image-quality checks** (reject poor frames with actionable guidance):
   - Brightness & exposure clipping (under-/over-exposed pixel ratio)
   - White-balance / lighting cast warning (warm indoor bulbs skew yellow!)
   - Blur detection (Laplacian variance)
   - Frame stability & minimum resolution
   - Region visibility / face-or-eye presence check
6. Perform **experimental color-space analysis** (OpenCV preprocessing):
   - Convert to CIE `L*a*b*`, `HSV`, and `YCbCr` color spaces
   - Apply optional white-reference / illumination normalization when available
   - Extract descriptive yellow-blue (`b*`) / saturation / redness metrics within ROI
7. Present clear **experimental observations** + image quality score + **mandatory recommendation for professional medical evaluation and lab bilirubin testing**.

## Privacy by Design
- Process frames **ephemerally in memory** by default.
- Do **not** upload or persist raw camera images without explicit, revocable user consent.
- If a user opts in to save a screening record, store only derived metadata (timestamp, region, quality score, lighting warning, non-diagnostic summary) unless explicit image consent is given.

## Planned Dependencies
- Frontend: native browser `MediaDevices` + Canvas API.
- Backend: `opencv-python-headless` (and optionally `mediapipe` for landmark-guided ROI extraction when justified).

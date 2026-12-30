import { Link } from 'react-router-dom'
import { FlaskConical, ShieldAlert } from 'lucide-react'
import { ReliabilityScorecard } from '../components/ReliabilityScorecard'
import { Button, Card } from '../components/ui'

const DIMENSIONS = [
  { id: 'A', name: 'Multi-region camera observation', status: 'Implemented (experimental)', detail: 'Live capture across eyes (primary), face, skin, palms, nails, and tongue.' },
  { id: 'B', name: 'Lighting robustness', status: 'Heuristic check', detail: 'Detects warm/yellow lighting cast, darkness, exposure clipping, and blur.' },
  { id: 'C', name: 'Skin-pigmentation fairness', status: 'Proposed study', detail: 'Parity testing across diverse skin tones pending consented clinical datasets.' },
  { id: 'D', name: 'Cross-device consistency', status: 'Proposed study', detail: 'Color-card calibration benchmark across smartphone and webcam sensors.' },
  { id: 'E', name: 'Explainable AI (SHAP)', status: 'Implemented & evaluated', detail: 'Permutation SHAP on ILPD rebuild-v1 with additivity verification.' },
  { id: 'F', name: 'Missing-data handling', status: 'Implemented (reporting)', detail: 'Report Scanner flags missing markers; ILPD imputers fit inside CV folds only.' },
  { id: 'G', name: 'Prediction uncertainty', status: 'Partial', detail: 'Experimental tertiles + JAUVI Reliability Scorecard (completeness, not risk).' },
  { id: 'H', name: 'Age-specific assessment', status: 'Implemented', detail: 'Separate Adult ILPD and Neonatal AAP 2022 guideline workflows.' },
  { id: 'I', name: 'Adult vs. newborn separation', status: 'Enforced', detail: 'Adult ILPD models are never applied to newborn profiles.' },
  { id: 'J', name: 'Subgroup performance', status: 'Proposed study', detail: 'Requires larger external cohorts stratified by age, sex, and gestational age.' },
]

export default function ResearchFairness() {
  return (
    <div className="research-fairness-module">
      <div className="safety-callout">
        <ShieldAlert size={18} />
        <span>
          <strong>Research integrity:</strong> Clearly distinguishes existing research, implemented features, and proposed studies.
          No unverified scientific discoveries or clinical validation claims are presented.
        </span>
      </div>

      <ReliabilityScorecard
        imageQuality="Not provided"
        lightingWarning={false}
        labFieldsPresent={0}
        labFieldsTotal={11}
        profileComplete={false}
        validationStatus="Research / Unvalidated"
        missingReasons={['Example preview — run Camera Screening or Report Scanner to supply live completeness inputs.']}
      />

      <Card style={{ marginTop: 18 }}>
        <div className="section-heading">
          <div>
            <h2><FlaskConical size={18} /> Ten Research & Fairness Dimensions</h2>
            <p>Accessible, Explainable and Uncertainty-Aware Multimodal Jaundice Health Assessment</p>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead><tr><th>#</th><th>Dimension</th><th>Status</th><th>Details</th></tr></thead>
            <tbody>
              {DIMENSIONS.map(d => (
                <tr key={d.id}>
                  <td><strong>{d.id}</strong></td>
                  <td>{d.name}</td>
                  <td>{d.status}</td>
                  <td>{d.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="quick-links" style={{ marginTop: 16 }}>
          <Button asChild variant="secondary"><Link to="/performance">Model Performance</Link></Button>
          <Button asChild variant="secondary"><Link to="/explainability">SHAP Explainability</Link></Button>
          <Button asChild variant="secondary"><Link to="/portal">Healthcare Portal</Link></Button>
        </div>
      </Card>
    </div>
  )
}

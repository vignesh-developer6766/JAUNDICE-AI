import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { Card } from './ui'

export interface ReliabilityScorecardProps {
  imageQuality?: 'Good' | 'Fair' | 'Poor' | 'Not provided'
  lightingWarning?: boolean
  labFieldsPresent: number
  labFieldsTotal: number
  profileComplete: boolean
  validationStatus: 'Research / Unvalidated' | 'Guideline Reference'
  missingReasons?: string[]
}

export function ReliabilityScorecard({
  imageQuality = 'Not provided',
  lightingWarning = false,
  labFieldsPresent,
  labFieldsTotal,
  profileComplete,
  validationStatus,
  missingReasons = [],
}: ReliabilityScorecardProps) {
  const reasons: string[] = [...missingReasons]
  if (imageQuality === 'Poor') reasons.push('Image quality is poor (blur, darkness, or exposure issue).')
  if (lightingWarning) reasons.push('Warm/yellow ambient lighting cast may skew visual observation.')
  if (labFieldsPresent < Math.ceil(labFieldsTotal * 0.5)) {
    reasons.push(`Only ${labFieldsPresent} of ${labFieldsTotal} laboratory markers are provided.`)
  }
  if (!profileComplete) reasons.push('Patient/newborn profile context is incomplete.')

  const inconclusive = reasons.length > 0

  return (
    <Card>
      <div className="section-heading">
        <div>
          <h2>JAUVI Reliability Scorecard</h2>
          <p>Information-quality & completeness indicator — <strong>NOT a medical risk score or probability of jaundice.</strong></p>
        </div>
        {inconclusive ? <AlertCircle size={20} color="#b45309" /> : <CheckCircle2 size={20} color="#087F8C" />}
      </div>

      <div className="planned-badge" style={{ marginTop: 8 }}>
        <Info size={14} /> Status: {inconclusive ? 'Inconclusive' : 'Assessable (Research Context)'}
      </div>

      <div className="population-stats">
        <div><small>Image quality</small><strong>{imageQuality}</strong></div>
        <div><small>Lighting suitability</small><strong>{lightingWarning ? 'Skew warning' : imageQuality === 'Not provided' ? 'N/A' : 'Suitable'}</strong></div>
        <div><small>Lab completeness</small><strong>{labFieldsPresent}/{labFieldsTotal}</strong></div>
        <div><small>Validation status</small><strong style={{ fontSize: '0.95rem' }}>{validationStatus}</strong></div>
      </div>

      {inconclusive ? (
        <>
          <h3 style={{ marginTop: 12 }}>Why this assessment is inconclusive</h3>
          <ul className="planned-list">
            {reasons.map(reason => <li key={reason}>{reason}</li>)}
          </ul>
        </>
      ) : (
        <p style={{ marginTop: 12, color: '#087F8C' }}>
          Inputs meet baseline research completeness checks. Clinical validation is still pending — always verify with a qualified clinician.
        </p>
      )}
    </Card>
  )
}

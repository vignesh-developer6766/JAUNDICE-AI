import { useState, type FormEvent } from 'react'
import { Baby, FlaskConical, ShieldAlert, Stethoscope } from 'lucide-react'
import { type Explanation } from '../api'
import { Button, Card } from '../components/ui'
import AssessmentForm from './Assessment'

interface NeonatalSummary {
  ageHours: number
  gestationalAge: number
  tsb: number | null
  previousTsb: number | null
  delta: number | null
  flags: string[]
  evaluationNote: string
}

const RISK_FACTORS = [
  'Isoimmune hemolytic disease (e.g., ABO/Rh incompatibility)',
  'G6PD deficiency or other hemolytic condition',
  'Suspected sepsis or acute illness',
  'Poor feeding or reduced wet diapers',
  'Lethargy, hypotonia, or high-pitched cry',
  'Fever or temperature instability',
]

function NeonatalAssessment() {
  const [ageHours, setAgeHours] = useState('')
  const [gestationalAge, setGestationalAge] = useState('38')
  const [tsb, setTsb] = useState('')
  const [previousTsb, setPreviousTsb] = useState('')
  const [feeding, setFeeding] = useState('Exclusive breastfeeding')
  const [selectedRisks, setSelectedRisks] = useState<string[]>([])
  const [summary, setSummary] = useState<NeonatalSummary | null>(null)

  function toggleRisk(label: string) {
    setSelectedRisks(prev => (prev.includes(label) ? prev.filter(item => item !== label) : [...prev, label]))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const hours = Number(ageHours)
    const ga = Number(gestationalAge)
    const tsbVal = tsb.trim() === '' ? null : Number(tsb)
    const prevVal = previousTsb.trim() === '' ? null : Number(previousTsb)
    const delta = tsbVal !== null && prevVal !== null ? tsbVal - prevVal : null

    const flags: string[] = []
    if (hours < 24 && tsbVal !== null) flags.push('Bilirubin measured in first 24 hours of life requires prompt pediatric evaluation.')
    if (ga < 38) flags.push(`Gestational age ${ga} weeks (< 38 wks): lower clinical review thresholds apply.`)
    if (feeding === 'Poor feeding / difficulty') flags.push('Poor feeding reported — evaluate hydration and intake promptly.')
    if (delta !== null && delta > 0.2 * Math.max(1, hours / 24)) {
      flags.push(`Reported TSB rose by ${delta.toFixed(1)} mg/dL from previous reading — clinician review recommended.`)
    }
    for (const rf of selectedRisks) flags.push(`Documented risk factor: ${rf}`)
    if (tsbVal === null) flags.push('No Total Serum Bilirubin (TSB) entered — visual appearance alone cannot determine bilirubin level.')

    const urgent =
      hours < 24 ||
      selectedRisks.some(r => r.includes('sepsis') || r.includes('Lethargy') || r.includes('Fever') || r.includes('Poor feeding'))

    setSummary({
      ageHours: hours,
      gestationalAge: ga,
      tsb: tsbVal,
      previousTsb: prevVal,
      delta,
      flags,
      evaluationNote: urgent
        ? 'Prompt in-person pediatric evaluation is recommended based on the reported timing or warning factors.'
        : 'Review these inputs with a pediatrician using the full age-in-hours and gestational-age nomogram (AAP 2022 guideline).',
    })
  }

  return (
    <div>
      <div className="safety-callout">
        <ShieldAlert size={18} />
        <span>
          <strong>Separate neonatal workflow (Research / Reference Mode):</strong> The adult ILPD model is <strong>never</strong> applied to newborns.
          This tool does <strong>not</strong> compute a machine-learning severity score, does not invent accuracy percentages, and never prescribes treatment.
        </span>
      </div>

      <Card>
        <div className="planned-badge">
          <FlaskConical size={15} /> Reference checklist only — consult AAP 2022 Clinical Practice Guideline & pediatrician
        </div>
        <form onSubmit={handleSubmit} className="assessment-form">
          <label>Age in hours<input type="number" min={0} max={336} required value={ageHours} onChange={e => setAgeHours(e.target.value)} /></label>
          <label>Gestational age (weeks)<input type="number" step="0.1" min={22} max={45} required value={gestationalAge} onChange={e => setGestationalAge(e.target.value)} /></label>
          <label>Total Serum Bilirubin — TSB (mg/dL, optional)<input type="number" step="0.1" min={0} max={50} value={tsb} onChange={e => setTsb(e.target.value)} /></label>
          <label>Previous TSB (mg/dL, optional)<input type="number" step="0.1" min={0} max={50} value={previousTsb} onChange={e => setPreviousTsb(e.target.value)} /></label>
          <label>Feeding status
            <select value={feeding} onChange={e => setFeeding(e.target.value)}>
              <option>Exclusive breastfeeding</option>
              <option>Formula</option>
              <option>Mixed</option>
              <option>Poor feeding / difficulty</option>
            </select>
          </label>
          <fieldset style={{ border: '1px solid #d4e3dc', borderRadius: 10, padding: 12 }}>
            <legend>Relevant risk factors & warning signs</legend>
            <div style={{ display: 'grid', gap: 6 }}>
              {RISK_FACTORS.map(rf => (
                <label key={rf} style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 400 }}>
                  <input type="checkbox" checked={selectedRisks.includes(rf)} onChange={() => toggleRisk(rf)} />
                  {rf}
                </label>
              ))}
            </div>
          </fieldset>
          <Button type="submit">Review neonatal checklist</Button>
        </form>
      </Card>

      {summary && (
        <Card style={{ marginTop: 18 }}>
          <h2>Neonatal review summary (non-diagnostic)</h2>
          <p>
            <strong>Age:</strong> {summary.ageHours} hours · <strong>Gestational age:</strong> {summary.gestationalAge} weeks ·{' '}
            <strong>TSB:</strong> {summary.tsb === null ? 'Not provided' : `${summary.tsb.toFixed(1)} mg/dL`}
            {summary.delta !== null ? ` (change: ${summary.delta >= 0 ? '+' : ''}${summary.delta.toFixed(1)} mg/dL)` : ''}
          </p>
          {summary.flags.length > 0 ? (
            <ul className="planned-list">
              {summary.flags.map(flag => <li key={flag}>{flag}</li>)}
            </ul>
          ) : (
            <p>No specific risk flags were selected. Routine age-appropriate clinical follow-up still applies.</p>
          )}
          <p><strong>Suggested evaluation:</strong> {summary.evaluationNote}</p>
          <p><small>Reference: Kemper AR et al., Clinical Practice Guideline Revision: Management of Hyperbilirubinemia in the Newborn Infant 35 or More Weeks of Gestation (AAP 2022).</small></p>
        </Card>
      )}
    </div>
  )
}

export default function AssessmentHub({ onResult }: { onResult: (result: Explanation) => void }) {
  const [workflow, setWorkflow] = useState<'adult' | 'neonatal'>('adult')
  return (
    <div>
      <div className="quick-links" style={{ marginBottom: 18 }}>
        <Button type="button" variant={workflow === 'adult' ? 'default' : 'secondary'} onClick={() => setWorkflow('adult')}>
          <Stethoscope size={16} /> Adult Assessment (ILPD + SHAP)
        </Button>
        <Button type="button" variant={workflow === 'neonatal' ? 'default' : 'secondary'} onClick={() => setWorkflow('neonatal')}>
          <Baby size={16} /> Neonatal Assessment (Separate Workflow)
        </Button>
      </div>
      {workflow === 'adult' ? <AssessmentForm onResult={onResult} /> : <NeonatalAssessment />}
    </div>
  )
}

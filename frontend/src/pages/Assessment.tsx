import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { api, type Assessment, type Explanation } from '../api'

const fields: { key: Exclude<keyof Assessment, 'gender'>; label: string }[] = [
  { key: 'age', label: 'Age (years)' },
  { key: 'total_bilirubin', label: 'Total bilirubin' },
  { key: 'direct_bilirubin', label: 'Direct bilirubin' },
  { key: 'alkaline_phosphatase', label: 'Alkaline phosphatase' },
  { key: 'alt', label: 'ALT (SGPT)' }, { key: 'ast', label: 'AST (SGOT)' },
  { key: 'total_proteins', label: 'Total proteins' }, { key: 'albumin', label: 'Albumin' },
  { key: 'albumin_globulin_ratio', label: 'Albumin / globulin ratio' },
]

// Conventional units are provisional until confirmed against the source documentation.
const units: Record<Exclude<keyof Assessment, 'gender'>, string> = {
  age: 'years', total_bilirubin: 'mg/dL', direct_bilirubin: 'mg/dL',
  alkaline_phosphatase: 'IU/L', alt: 'IU/L', ast: 'IU/L',
  total_proteins: 'g/dL', albumin: 'g/dL', albumin_globulin_ratio: 'unitless',
}

export default function AssessmentForm({ onResult }: { onResult: (result: Explanation) => void }) {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const payload = Object.fromEntries(fields.map(({ key }) => [key, Number(data.get(key))])) as Omit<Assessment, 'gender'>
    setBusy(true); setMessage('')
    try {
      const response = await api.post<Explanation>('/predictions', { ...payload, gender: data.get('gender') }, { timeout: 60000 })
      onResult(response.data)
      navigate('/assessment/result')
    } catch (error) {
      setMessage(axios.isAxiosError(error) && error.response?.status === 503
        ? 'Prediction artifacts are currently unavailable.'
        : 'The assessment could not be submitted. Check the inputs and API connection.')
    } finally { setBusy(false) }
  }
  return <section className="panel"><h2>Assessment inputs</h2><p>Units shown are conventional and require source confirmation. This research model does not provide a clinical diagnosis.</p>
    <form onSubmit={submit}><div className="form-grid">{fields.map(({ key, label }) => <label key={key}>{label}<small>{units[key]}</small><input aria-label={label} name={key} type="number" min="0" step="any" required /></label>)}
      <label>Gender (dataset category)<select name="gender" required defaultValue=""><option value="" disabled>Select category</option><option>Male</option><option>Female</option></select></label></div>
      <button className="primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit assessment'}</button>
      {message && <p role="status" className="notice">{message}</p>}
    </form></section>
}

export function ContributionResult({ result }: { result: Explanation }) {
  const ordered = [...result.contributions].sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
  const max = Math.max(...ordered.map(c => Math.abs(c.value)), 0.001)
  return <section className="panel result-panel"><h2>Classification result</h2>
    <p><strong>{result.predicted_class}</strong> · Liver-patient class probability {(result.classification_probability * 100).toFixed(1)}% · Threshold {result.threshold}</p>
    {result.experimental_group && <p>Experimental model grouping · {result.experimental_group}. This is not a clinical severity grade.</p>}
    {result.assessed_at && <p>Assessment time: {new Date(result.assessed_at).toLocaleString()}</p>}
    <p>This is an ILPD classification probability. It does not estimate personal mortality.</p>
    <h3>Model contribution explanation</h3><p>Baseline probability {(result.base_value * 100).toFixed(1)}%. Positive contributions increase the liver-patient output and negative contributions decrease it.</p>
    <div className="contributions">{ordered.map(c => <div className="contribution" key={c.feature}>
      <span>{c.feature.replaceAll('_', ' ')}</span><div className="bar-track"><i className={c.value < 0 ? 'negative' : 'positive'} style={{ width: `${Math.abs(c.value) / max * 100}%` }} /></div>
      <strong>{c.value >= 0 ? '+' : ''}{(c.value * 100).toFixed(1)} pp</strong></div>)}</div>
    <p>SHAP explains model output and does not establish medical causation. Model {result.model_version}.</p></section>
}



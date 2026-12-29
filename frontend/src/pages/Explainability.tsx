import { useEffect, useState } from 'react'
import { api, type ExplanationSummary } from '../api'

export default function Explainability() {
  const [summary, setSummary] = useState<ExplanationSummary | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => { api.get<ExplanationSummary>('/explanations/summary').then(r => setSummary(r.data)).catch(() => setError(true)) }, [])
  if (error) return <section className="panel" role="status">SHAP summary is unavailable.</section>
  if (!summary) return <section className="panel" role="status">Loading SHAP summary…</section>
  return <section className="panel"><h2>Model explainability</h2>
    <p>Permutation SHAP estimates feature contributions to the liver-patient classification output. Global plots summarize {summary.summary_rows} training examples using {summary.background_rows} background records.</p>
    <div className="chart-grid"><figure><img src="/api/v1/explanations/charts/summary" alt="SHAP summary plot" /><figcaption>Feature contributions across examples</figcaption></figure>
      <figure><img src="/api/v1/explanations/charts/importance" alt="Mean absolute SHAP importance" /><figcaption>Mean absolute contribution</figcaption></figure>
      <figure><img src="/api/v1/explanations/charts/individual_example" alt="Example SHAP contributions" /><figcaption>Training example contributions</figcaption></figure></div>
    <p>Feature importance describes model behavior and does not establish medical causation. Submit an assessment to see its individual explanation.</p></section>
}


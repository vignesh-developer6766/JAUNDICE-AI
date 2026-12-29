import { useEffect, useState } from 'react'
import { api, type Evaluation, type ModelMetrics } from '../api'

export default function Performance() {
  const [report, setReport] = useState<Evaluation | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => { api.get<Evaluation>('/model/metrics').then(r => setReport(r.data)).catch(() => setError(true)) }, [])
  if (error) return <section className="panel" role="status">Evaluation metrics are currently unavailable.</section>
  if (!report) return <section className="panel" role="status">Loading evaluation…</section>
  const labels: Record<string, string> = { logistic: 'Logistic Regression', forest: 'Random Forest', xgboost: 'XGBoost', ensemble: 'Weighted Ensemble' }
  const metrics: { key: keyof Pick<ModelMetrics, 'accuracy' | 'precision' | 'recall' | 'f1' | 'roc_auc'>; label: string }[] = [
    { key: 'accuracy', label: 'Accuracy' }, { key: 'precision', label: 'Precision' },
    { key: 'recall', label: 'Recall' }, { key: 'f1', label: 'F1' }, { key: 'roc_auc', label: 'ROC-AUC' },
  ]
  return <section className="panel"><h2>Held-out model evaluation</h2><p>Version {report.model_version} · {report.test_rows} records · Threshold {report.threshold} · Positive class: {report.positive_class}</p>
    <div className="table-wrap"><table><thead><tr><th>Model</th>{metrics.map(m => <th key={m.key}>{m.label}</th>)}</tr></thead>
      <tbody>{Object.entries(report.models).map(([name, values]) => <tr key={name}><th scope="row">{labels[name] ?? name}</th>{metrics.map(m => <td key={m.key}>{values[m.key].toFixed(3)}</td>)}</tr>)}</tbody></table></div>
    <div className="chart-grid"><figure><img src="/api/v1/model/charts/roc_curves" alt="Held-out ROC curves for the four models" /><figcaption>ROC curves</figcaption></figure>
      <figure><img src="/api/v1/model/charts/precision_recall_curves" alt="Held-out precision-recall curves for the four models" /><figcaption>Precision-recall curves</figcaption></figure>
      <figure><img src="/api/v1/model/charts/confusion_matrices" alt="Confusion matrices for the four models" /><figcaption>Confusion matrices</figcaption></figure></div>
    <p>Metrics describe this dataset split. External clinical validation remains necessary.</p></section>
}


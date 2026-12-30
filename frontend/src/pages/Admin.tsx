import { useEffect, useState } from 'react'
import { Activity, Download, Printer, ShieldCheck } from 'lucide-react'
import { api, healthApi, type Evaluation, type HealthResponse } from '../api'
import { Button, Card } from '../components/ui'

const ROLE_SUMMARY = [
  { role: 'general_public', scope: 'Education, awareness, public WHO aggregates' },
  { role: 'patient', scope: 'Own profiles, camera/report tools, own assessments' },
  { role: 'parent_caregiver', scope: 'Child & newborn profiles with guardian consent' },
  { role: 'doctor', scope: 'Authorized patient reviews, observations, follow-ups' },
  { role: 'nurse', scope: 'Monitoring entries and follow-up tracking' },
  { role: 'researcher', scope: 'De-identified aggregates only (HTTP 403 on PII)' },
  { role: 'administrator', scope: 'Platform governance, roles, system health, audit logs' },
]

export default function Admin() {
  const [health, setHealth] = useState<'Checking' | 'Online' | 'Offline'>('Checking')
  const [modelAvailable, setModelAvailable] = useState<boolean | null>(null)
  const [metrics, setMetrics] = useState<Evaluation | null>(null)

  useEffect(() => {
    let active = true
    healthApi.get<HealthResponse>('/health')
      .then(res => {
        if (!active) return
        setHealth('Online')
        setModelAvailable(Boolean(res.data?.model_available))
      })
      .catch(() => { if (active) setHealth('Offline') })

    api.get<Evaluation>('/model/metrics')
      .then(res => { if (active && res.data?.models) setMetrics(res.data) })
      .catch(() => { /* keep null offline state */ })

    return () => { active = false }
  }, [])

  function exportMetricsCsv() {
    if (!metrics?.models) return
    const header = 'model_version,model_name,accuracy,precision,recall,f1,roc_auc,average_precision'
    const rows = Object.entries(metrics.models).map(([name, m]) => [
      metrics.model_version,
      name,
      m.accuracy.toFixed(4),
      m.precision.toFixed(4),
      m.recall.toFixed(4),
      m.f1.toFixed(4),
      m.roc_auc.toFixed(4),
      m.average_precision.toFixed(4),
    ].join(','))
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `jauvi_model_metrics_${metrics.model_version}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-module">
      <div className="dashboard-charts">
        <Card>
          <div className="section-heading">
            <div>
              <h2><Activity size={18} /> Platform health</h2>
              <p>Live backend probe (no synthetic status)</p>
            </div>
          </div>
          <p><strong>API status:</strong> {health}</p>
          <p><strong>Model artifact:</strong> {modelAvailable === null ? 'Unavailable (API offline)' : modelAvailable ? 'Loaded' : 'Missing'}</p>
          <p><strong>Prediction history default:</strong> Disabled (`PREDICTION_HISTORY_ENABLED=false`)</p>
        </Card>
        <Card>
          <div className="section-heading">
            <div>
              <h2><ShieldCheck size={18} /> Governance & exports</h2>
              <p>Separate from individual clinical records</p>
            </div>
          </div>
          <p>Audit logs record actor, role, action, resource, and outcome — never passwords, tokens, or raw PHI.</p>
          <div className="quick-links">
            <Button type="button" variant="secondary" onClick={exportMetricsCsv} disabled={!metrics}>
              <Download size={15} /> Export metrics CSV
            </Button>
            <Button type="button" variant="secondary" onClick={() => window.print()}>
              <Printer size={15} /> Print / Save PDF
            </Button>
          </div>
        </Card>
      </div>

      <Card style={{ marginTop: 18 }}>
        <h2>Model monitoring ({metrics?.model_version ?? 'Unavailable'})</h2>
        {metrics?.models ? (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Model</th><th>Accuracy</th><th>Precision</th><th>Recall</th><th>F1</th><th>ROC-AUC</th></tr>
              </thead>
              <tbody>
                {Object.entries(metrics.models).map(([name, m]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{(m.accuracy * 100).toFixed(2)}%</td>
                    <td>{(m.precision * 100).toFixed(2)}%</td>
                    <td>{(m.recall * 100).toFixed(2)}%</td>
                    <td>{(m.f1 * 100).toFixed(2)}%</td>
                    <td>{m.roc_auc.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>Live evaluation metrics are unavailable while the backend API is offline.</p>
        )}
        <p style={{ marginTop: 10 }}><small>Automated drift monitoring requires longitudinal production telemetry and is not yet active.</small></p>
      </Card>

      <Card style={{ marginTop: 18 }}>
        <h2>Configured RBAC roles ({ROLE_SUMMARY.length})</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead><tr><th>Role</th><th>Access Scope</th></tr></thead>
            <tbody>
              {ROLE_SUMMARY.map(r => (
                <tr key={r.role}><td><code>{r.role}</code></td><td>{r.scope}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

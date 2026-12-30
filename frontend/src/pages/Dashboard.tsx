import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowRight, BarChart3, ClipboardList, Globe2, HeartPulse } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api, type Evaluation } from '../api'
import { Button, Card } from '../components/ui'

interface Overview { summary: { deaths: number; countries_covered: number; crude_rate: number } | null }
interface Trend { year: number; deaths: number }
const names: Record<string, string> = { logistic: 'Logistic regression', forest: 'Random forest', xgboost: 'XGBoost', ensemble: 'Weighted ensemble' }

export default function Dashboard() {
  const [metrics, setMetrics] = useState<Evaluation | null>(null)
  const [overview, setOverview] = useState<Overview | null>(null)
  const [trends, setTrends] = useState<Trend[]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    let active = true
    Promise.allSettled([
      api.get<Evaluation>('/model/metrics'), api.get<Overview>('/analytics/overview'),
      api.get<{ items: Trend[] }>('/analytics/trends'), api.get<{ total: number }>('/predictions', { params: { limit: 1 } }),
    ]).then(([m, o, t, h]) => {
      if (!active) return
      if (m.status === 'fulfilled' && m.value.data?.models) setMetrics(m.value.data)
      if (o.status === 'fulfilled' && o.value.data && typeof o.value.data === 'object') setOverview(o.value.data)
      if (t.status === 'fulfilled' && Array.isArray(t.value.data?.items)) setTrends(t.value.data.items)
      if (h.status === 'fulfilled' && typeof h.value.data?.total === 'number') setTotal(h.value.data.total)
      setLoaded(true)
    })
    return () => { active = false }
  }, [])
  const modelData = metrics?.models ? Object.entries(metrics.models).map(([key, value]) => ({ name: names[key] ?? key, auc: Number(value.roc_auc.toFixed(3)) })) : []
  const stats = [
    { label: 'Stored assessments', value: total === null ? '—' : total.toLocaleString(), detail: total === null ? 'History disabled or unavailable' : 'Prediction history', icon: ClipboardList },
    { label: 'Ensemble ROC-AUC', value: metrics?.models.ensemble?.roc_auc.toFixed(3) ?? '—', detail: 'Held-out evaluation', icon: Activity },
    { label: 'Countries covered', value: overview?.summary?.countries_covered.toLocaleString() ?? '—', detail: 'WHO estimates, 2023', icon: Globe2 },
    { label: 'Estimated deaths', value: overview?.summary ? Math.round(overview.summary.deaths).toLocaleString() : '—', detail: 'Cirrhosis, 2023', icon: HeartPulse },
  ]
  return <>
    <div className="dashboard-intro"><div><div className="eyebrow">RESEARCH OVERVIEW</div><h1>Research dashboard</h1><p>Model performance and population estimates at a glance.</p></div>
      <Button asChild><Link to="/assessment">New assessment <ArrowRight size={16} /></Link></Button></div>
    <div className="stat-grid">{stats.map(({ label, value, detail, icon: Icon }) => <Card key={label} className="stat-card">
      <div className="stat-icon"><Icon size={19} /></div><small>{label}</small><strong>{loaded ? value : '…'}</strong><span>{detail}</span>
    </Card>)}</div>
    <div className="dashboard-charts"><Card><div className="section-heading"><div><h2>Mortality trend</h2><p>WHO estimates · covered countries</p></div><Globe2 size={20} /></div>
      {trends.length ? <div className="rechart"><ResponsiveContainer width="100%" height={250}><LineChart data={trends} margin={{ top: 12, right: 12, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']} tick={{ fontSize: 11 }} />
        <YAxis width={58} tickFormatter={v => `${(Number(v) / 1000000).toFixed(1)}m`} tick={{ fontSize: 11 }} />
        <Tooltip formatter={v => Number(v).toLocaleString(undefined, { maximumFractionDigits: 0 })} />
        <Line dataKey="deaths" name="Estimated deaths" stroke="#16816b" strokeWidth={3} dot={{ r: 3 }} /></LineChart></ResponsiveContainer></div> : <p>{loaded ? 'Trend data unavailable.' : 'Loading trend…'}</p>}
      <Button asChild variant="ghost"><Link to="/population">Explore population data <ArrowRight size={15} /></Link></Button></Card>
      <Card><div className="section-heading"><div><h2>Model comparison</h2><p>Held-out ROC-AUC</p></div><BarChart3 size={20} /></div>
      {modelData.length ? <div className="rechart"><ResponsiveContainer width="100%" height={250}><BarChart data={modelData} layout="vertical" margin={{ top: 12, right: 12, left: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" domain={[0, 1]} tick={{ fontSize: 11 }} />
        <YAxis type="category" dataKey="name" width={112} tick={{ fontSize: 11 }} /><Tooltip />
        <Bar dataKey="auc" name="ROC-AUC" fill="#16816b" radius={[0, 5, 5, 0]} /></BarChart></ResponsiveContainer></div> : <p>{loaded ? 'Evaluation unavailable.' : 'Loading metrics…'}</p>}
      <Button asChild variant="ghost"><Link to="/performance">View model performance <ArrowRight size={15} /></Link></Button></Card></div>
    <div className="quick-links"><Button asChild variant="secondary"><Link to="/assessment">Assessment workspace</Link></Button>
      <Button asChild variant="secondary"><Link to="/explainability">Explore SHAP</Link></Button></div>
  </>
}

import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import { api, type Explanation } from '../api'
import { Button, Card } from '../components/ui'
import { ContributionResult } from './Assessment'

interface HistoryItem extends Explanation { prediction_id: string; created_at: string; predicted_class: string }

export default function History() {
  const [offset, setOffset] = useState(0)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [page, setPage] = useState<{ items: HistoryItem[]; total: number } | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'disabled' | 'error'>('loading')
  useEffect(() => {
    let active = true
    setStatus('loading')
    api.get<{ items: HistoryItem[]; total: number }>('/predictions', { params: { limit: 25, offset, start: start || undefined, end: end || undefined } })
      .then(r => { if (active) { setPage(r.data); setStatus('ready') } })
      .catch(e => { if (active) setStatus(axios.isAxiosError(e) && e.response?.status === 503 ? 'disabled' : 'error') })
    return () => { active = false }
  }, [offset, start, end])
  return <><div className="page-heading"><div className="eyebrow">RESEARCH RECORDS</div><h1>Prediction history</h1><p>Stored classification outputs and explanations.</p></div>
    <Card><div className="form-grid">
      <label>From date<input type="date" value={start} onChange={e => { setStart(e.target.value); setOffset(0) }} /></label>
      <label>To date<input type="date" value={end} onChange={e => { setEnd(e.target.value); setOffset(0) }} /></label>
    </div>{status === 'loading' ? <p role="status">Loading history…</p> : status === 'disabled' ? <p role="status">History is disabled. Database persistence must be enabled before records appear.</p>
      : status === 'error' ? <p role="status">History could not be loaded.</p> : !page?.items.length ? <p>No stored assessments yet.</p> : <>
        <div className="table-wrap"><table><thead><tr><th>Recorded</th><th>Class</th><th>Probability</th><th>Model</th><th>Details</th></tr></thead>
          <tbody>{page.items.map(item => <tr key={item.prediction_id}><td>{new Date(item.created_at).toLocaleString()}</td><td>{item.predicted_class}</td>
            <td>{(item.classification_probability * 100).toFixed(1)}%</td><td>{item.model_version}</td><td><Link to={`/history/${item.prediction_id}`}>View</Link></td></tr>)}</tbody></table></div>
        <div className="quick-links"><Button variant="secondary" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 25))}>Previous</Button>
          <Button variant="secondary" disabled={offset + 25 >= page.total} onClick={() => setOffset(offset + 25)}>Next</Button></div></>}</Card></>
}

export function HistoryDetail() {
  const { id } = useParams()
  const [item, setItem] = useState<HistoryItem | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => { let active = true; setItem(null); setError(false)
    api.get<HistoryItem>(`/predictions/${id}`).then(r => { if (active) setItem(r.data) }).catch(() => { if (active) setError(true) })
    return () => { active = false }
  }, [id])
  return <><div className="page-heading"><div className="eyebrow">RESEARCH RECORDS</div><h1>Assessment details</h1></div>
    {error ? <Card>Record unavailable.</Card> : item ? <ContributionResult result={item} /> : <Card>Loading record…</Card>}
    <Button asChild variant="ghost"><Link to="/history">Back to history</Link></Button></>
}

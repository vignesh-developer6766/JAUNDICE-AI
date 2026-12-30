import { useMemo, useState, type FormEvent } from 'react'
import { BellRing, HeartPulse, ShieldAlert } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Button, Card } from '../components/ui'

interface LabEntry {
  id: string
  date: string
  totalBilirubin: number
  directBilirubin: number
  alt: number
  ast: number
  albumin: number
  note: string
}

interface AlertItem {
  id: string
  level: 'review' | 'followup'
  message: string
}

const DEMO_LABEL = 'Session-only entries (not persisted publicly).'

export default function Monitoring() {
  const [entries, setEntries] = useState<LabEntry[]>([])
  const [date, setDate] = useState('')
  const [totalBilirubin, setTotalBilirubin] = useState('')
  const [directBilirubin, setDirectBilirubin] = useState('')
  const [alt, setAlt] = useState('')
  const [ast, setAst] = useState('')
  const [albumin, setAlbumin] = useState('')
  const [note, setNote] = useState('')
  const [followUpDate, setFollowUpDate] = useState('')

  function handleAdd(event: FormEvent) {
    event.preventDefault()
    const item: LabEntry = {
      id: `obs-${Date.now()}`,
      date,
      totalBilirubin: Number(totalBilirubin),
      directBilirubin: Number(directBilirubin),
      alt: Number(alt),
      ast: Number(ast),
      albumin: Number(albumin),
      note: note.trim(),
    }
    setEntries(prev => [...prev, item].sort((a, b) => a.date.localeCompare(b.date)))
    setDate(''); setTotalBilirubin(''); setDirectBilirubin(''); setAlt(''); setAst(''); setAlbumin(''); setNote('')
  }

  const alerts = useMemo<AlertItem[]>(() => {
    const list: AlertItem[] = []
    if (entries.length > 0) {
      const latest = entries[entries.length - 1]
      if (latest.totalBilirubin > 1.2) list.push({ id: 'tb-high', level: 'review', message: `Latest Total Bilirubin (${latest.totalBilirubin} mg/dL) is above typical adult reference range (≤ 1.2 mg/dL). Arrange clinician review.` })
      if (latest.directBilirubin > 0.3) list.push({ id: 'db-high', level: 'review', message: `Latest Direct Bilirubin (${latest.directBilirubin} mg/dL) is above typical reference range (≤ 0.3 mg/dL).` })
      if (latest.alt > 56) list.push({ id: 'alt-high', level: 'review', message: `Latest ALT (${latest.alt} U/L) is elevated above typical range (≤ 56 U/L).` })
      if (latest.ast > 40) list.push({ id: 'ast-high', level: 'review', message: `Latest AST (${latest.ast} U/L) is elevated above typical range (≤ 40 U/L).` })
      if (latest.albumin < 3.5) list.push({ id: 'alb-low', level: 'review', message: `Latest Albumin (${latest.albumin} g/dL) is below typical range (≥ 3.5 g/dL).` })
      if (entries.length >= 2) {
        const prev = entries[entries.length - 2]
        const tbDelta = latest.totalBilirubin - prev.totalBilirubin
        if (tbDelta >= 0.5) list.push({ id: 'tb-delta', level: 'review', message: `Total Bilirubin increased by +${tbDelta.toFixed(1)} mg/dL between ${prev.date} and ${latest.date}.` })
        if (prev.alt > 0 && (latest.alt - prev.alt) / prev.alt >= 0.25) {
          list.push({ id: 'alt-delta', level: 'review', message: `ALT rose by more than 25% (${prev.alt} → ${latest.alt} U/L).` })
        }
      }
    } else {
      list.push({ id: 'missing-data', level: 'followup', message: 'No laboratory entries recorded yet. Add readings to track longitudinal trends.' })
    }
    if (followUpDate) {
      const today = new Date().toISOString().slice(0, 10)
      if (followUpDate < today) list.push({ id: 'fu-overdue', level: 'followup', message: `Scheduled follow-up (${followUpDate}) appears overdue.` })
      else list.push({ id: 'fu-next', level: 'followup', message: `Next follow-up reminder: ${followUpDate}.` })
    }
    return list
  }, [entries, followUpDate])

  return (
    <div className="monitoring-module">
      <div className="safety-callout">
        <ShieldAlert size={18} />
        <span>
          <strong>Human-review alerts only:</strong> Monitoring alerts never independently recommend or prescribe treatment and must never delay urgent medical evaluation.
          For newborns, track age in hours and TSB directly with a pediatrician. {DEMO_LABEL}
        </span>
      </div>

      <Card>
        <h2><HeartPulse size={18} /> Record laboratory follow-up</h2>
        <form onSubmit={handleAdd} className="assessment-form">
          <label>Date<input type="date" required value={date} onChange={e => setDate(e.target.value)} /></label>
          <label>Total Bilirubin (mg/dL)<input type="number" step="0.1" min={0} required value={totalBilirubin} onChange={e => setTotalBilirubin(e.target.value)} /></label>
          <label>Direct Bilirubin (mg/dL)<input type="number" step="0.1" min={0} required value={directBilirubin} onChange={e => setDirectBilirubin(e.target.value)} /></label>
          <label>ALT (U/L)<input type="number" step="1" min={0} required value={alt} onChange={e => setAlt(e.target.value)} /></label>
          <label>AST (U/L)<input type="number" step="1" min={0} required value={ast} onChange={e => setAst(e.target.value)} /></label>
          <label>Albumin (g/dL)<input type="number" step="0.1" min={0} required value={albumin} onChange={e => setAlbumin(e.target.value)} /></label>
          <label>Doctor observation / note (optional)<input value={note} onChange={e => setNote(e.target.value)} /></label>
          <label>Next follow-up date (optional)<input type="date" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} /></label>
          <Button type="submit">Add to timeline</Button>
        </form>
      </Card>

      <Card style={{ marginTop: 18 }}>
        <h2><BellRing size={18} /> Early review alerts ({alerts.length})</h2>
        <ul className="planned-list">
          {alerts.map(a => <li key={a.id}>{a.message}</li>)}
        </ul>
      </Card>

      {entries.length > 0 && (
        <div className="dashboard-charts">
          <Card>
            <h2>Bilirubin trend (mg/dL)</h2>
            <div className="rechart">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={entries}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line dataKey="totalBilirubin" name="Total Bilirubin" stroke="#087F8C" strokeWidth={2.5} />
                  <Line dataKey="directBilirubin" name="Direct Bilirubin" stroke="#E9B949" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card>
            <h2>Liver enzyme trend (U/L)</h2>
            <div className="rechart">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={entries}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line dataKey="alt" name="ALT" stroke="#142B45" strokeWidth={2.5} />
                  <Line dataKey="ast" name="AST" stroke="#087F8C" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      <Card style={{ marginTop: 18 }}>
        <h2>Patient health timeline ({entries.length})</h2>
        {entries.length === 0 ? (
          <p>No timeline records yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Date</th><th>Total Bilirubin</th><th>Direct Bilirubin</th><th>ALT</th><th>AST</th><th>Albumin</th><th>Note</th></tr>
              </thead>
              <tbody>
                {entries.map(e => (
                  <tr key={e.id}>
                    <td>{e.date}</td>
                    <td>{e.totalBilirubin} mg/dL</td>
                    <td>{e.directBilirubin} mg/dL</td>
                    <td>{e.alt} U/L</td>
                    <td>{e.ast} U/L</td>
                    <td>{e.albumin} g/dL</td>
                    <td>{e.note || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { FlaskConical, ShieldAlert } from 'lucide-react'
import { Button, Card } from '../components/ui'

interface ModulePlannedProps {
  number: number
  title: string
  phase: string
  description: string
  plannedCapabilities: string[]
  safetyNote: string
}

export default function ModulePlanned({
  number,
  title,
  phase,
  description,
  plannedCapabilities,
  safetyNote,
}: ModulePlannedProps) {
  return (
    <div className="module-planned">
      <div className="page-heading">
        <div className="eyebrow">MODULE {number} · PLANNED ({phase})</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <Card>
        <div className="planned-badge">
          <FlaskConical size={16} /> Not yet implemented — scheduled for {phase}
        </div>
        <h2>Planned capabilities</h2>
        <ul className="planned-list">
          {plannedCapabilities.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="safety-callout">
          <ShieldAlert size={18} />
          <span>{safetyNote}</span>
        </div>
        <div className="quick-links">
          <Button asChild variant="secondary"><Link to="/">Return to Dashboard</Link></Button>
          <Button asChild><Link to="/assessment">Open Live AI Assessment</Link></Button>
        </div>
      </Card>
    </div>
  )
}

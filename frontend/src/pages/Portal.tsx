import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardCheck, FlaskConical, Hospital, ShieldAlert, Stethoscope, UserCheck } from 'lucide-react'
import { Button, Card } from '../components/ui'

type PortalRole = 'doctor' | 'nurse' | 'hospital' | 'researcher'

const ROLE_META: Record<PortalRole, { label: string; title: string; summary: string; permissions: string[]; actions: { label: string; to: string }[] }> = {
  doctor: {
    label: 'Doctor',
    title: 'Physician Review Workspace',
    summary: 'Review authorized adult and newborn profiles, lab trends, SHAP model explanations, and follow-up observations.',
    permissions: [
      'Authorized patient & newborn profiles (requires authenticated doctor role on backend)',
      'Laboratory report verification & review observations',
      'Assessment history & follow-up scheduling',
    ],
    actions: [
      { label: 'Open Patients & Profiles', to: '/patients' },
      { label: 'Open Assessment History', to: '/history' },
      { label: 'Open Monitoring', to: '/monitoring' },
    ],
  },
  nurse: {
    label: 'Nurse',
    title: 'Nursing Monitoring Workspace',
    summary: 'Track follow-ups, enter authorized monitoring readings, and flag abnormal changes for physician review.',
    permissions: [
      'Patient monitoring & follow-up tracking',
      'Authorized vital & laboratory note entry',
      'Never independently prescribes treatment',
    ],
    actions: [
      { label: 'Open Monitoring & Alerts', to: '/monitoring' },
      { label: 'Open Medical Reports', to: '/reports' },
    ],
  },
  hospital: {
    label: 'Hospital',
    title: 'Department & Operations Overview',
    summary: 'Coordinate authorized clinical staff roles, appointment/follow-up tracking, and report governance across departments.',
    permissions: [
      'Role-based access control across clinical staff',
      'Audit-logged report & record governance',
      'Zero public exposure of patient records',
    ],
    actions: [
      { label: 'Open Administration', to: '/admin' },
      { label: 'Open Global Intelligence', to: '/population' },
    ],
  },
  researcher: {
    label: 'Researcher',
    title: 'De-Identified Research Workspace',
    summary: 'Access aggregate model evaluations, SHAP feature importance summaries, and WHO population mortality statistics only.',
    permissions: [
      'Blocked (HTTP 403) from all identifiable patient & newborn records',
      'Aggregate WHO cirrhosis estimates & CSV export',
      'Versioned ILPD model metrics, ROC-AUC, and confusion matrices',
    ],
    actions: [
      { label: 'View Model Performance', to: '/performance' },
      { label: 'Explore SHAP Explainability', to: '/explainability' },
      { label: 'Export WHO Aggregates', to: '/population' },
    ],
  },
}

export default function Portal() {
  const [role, setRole] = useState<PortalRole>('doctor')
  const active = ROLE_META[role]

  return (
    <div className="portal-module">
      <div className="safety-callout">
        <ShieldAlert size={18} />
        <span>
          <strong>Role-based governance:</strong> Backend routes enforce strict RBAC and ownership checks.
          Identifiable patient records are <strong>blocked (HTTP 403)</strong> for researchers and unauthenticated visitors.
        </span>
      </div>

      <div className="quick-links" style={{ marginBottom: 18 }}>
        <Button type="button" variant={role === 'doctor' ? 'default' : 'secondary'} onClick={() => setRole('doctor')}><Stethoscope size={15} /> Doctor</Button>
        <Button type="button" variant={role === 'nurse' ? 'default' : 'secondary'} onClick={() => setRole('nurse')}><ClipboardCheck size={15} /> Nurse</Button>
        <Button type="button" variant={role === 'hospital' ? 'default' : 'secondary'} onClick={() => setRole('hospital')}><Hospital size={15} /> Hospital</Button>
        <Button type="button" variant={role === 'researcher' ? 'default' : 'secondary'} onClick={() => setRole('researcher')}><FlaskConical size={15} /> Researcher</Button>
      </div>

      <Card>
        <div className="section-heading">
          <div>
            <h2>{active.title}</h2>
            <p>{active.summary}</p>
          </div>
          <UserCheck size={20} />
        </div>
        <h3>Role permissions & boundaries</h3>
        <ul className="planned-list">
          {active.permissions.map(item => <li key={item}>{item}</li>)}
        </ul>
        <div className="quick-links">
          {active.actions.map(action => (
            <Button key={action.to} asChild variant="secondary">
              <Link to={action.to}>{action.label}</Link>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  )
}

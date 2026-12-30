import { Component, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import {
  Bot,
  Camera,
  ClipboardList,
  FileText,
  FlaskConical,
  Globe2,
  HeartPulse,
  Hospital,
  LayoutDashboard,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react'
import { healthApi, type Explanation, type HealthResponse } from './api'
import { JauviLogo } from './components/brand/JauviLogo'
import { Button, Card } from './components/ui'
import { ModeProvider, useExperienceMode } from './context/ModeContext'
import Dashboard from './pages/Dashboard'
import ProjectHome from './pages/ProjectHome'
import AssessmentForm, { ContributionResult } from './pages/Assessment'
import AssessmentHub from './pages/AssessmentHub'
import Performance from './pages/Performance'
import Explainability from './pages/Explainability'
import History, { HistoryDetail } from './pages/History'
import Methodology from './pages/Methodology'
import Patients from './pages/Patients'
import CameraScreening from './pages/CameraScreening'
import ReportScanner from './pages/ReportScanner'
import Monitoring from './pages/Monitoring'
import Assistant from './pages/Assistant'
import Portal from './pages/Portal'
import ResearchFairness from './pages/ResearchFairness'
import Admin from './pages/Admin'
import Population from './Population'
import './tailwind.css'
import './style.css'
import './workspace.css'

const modules = [
  { path: '/', name: 'Dashboard', icon: LayoutDashboard, status: 'live' },
  { path: '/population', name: 'Global Intelligence', icon: Globe2, status: 'live' },
  { path: '/patients', name: 'Patients', icon: Users, status: 'live' },
  { path: '/camera', name: 'Camera Screening', icon: Camera, status: 'live' },
  { path: '/reports', name: 'Medical Reports', icon: FileText, status: 'live' },
  { path: '/assessment', name: 'AI Assessment', icon: Stethoscope, status: 'live' },
  { path: '/monitoring', name: 'Monitoring', icon: HeartPulse, status: 'live' },
  { path: '/assistant', name: 'AI Assistant', icon: Bot, status: 'live' },
  { path: '/research', name: 'Research & Fairness', icon: Hospital, status: 'live' },
  { path: '/admin', name: 'Administration', icon: ShieldCheck, status: 'live' },
] as const

const routeNames: Record<string, string> = {
  '/welcome': 'Project Home',
  '/performance': 'Model Performance',
  '/explainability': 'Explainability',
  '/history': 'Prediction History',
  '/methodology': 'Methodology',
  '/portal': 'Healthcare Portal',
}

function Heading({ title, eyebrow, description, children }: { title: string; eyebrow: string; description: string; children: ReactNode }) {
  return <><div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{children}</>
}

function Workspace() {
  const location = useLocation()
  const { mode, toggleMode } = useExperienceMode()
  const [result, setResult] = useState<Explanation | null>(null)
  const [connection, setConnection] = useState<'Checking' | 'Connected' | 'Offline'>('Checking')
  useEffect(() => {
    healthApi.get<HealthResponse>('/health')
      .then(() => setConnection('Connected'))
      .catch(() => setConnection('Offline'))
  }, [])
  const current =
    modules.find(m => (m.path === '/' ? location.pathname === '/' : location.pathname.startsWith(m.path)))?.name ??
    Object.entries(routeNames).find(([path]) => location.pathname.startsWith(path))?.[1] ??
    'Dashboard'

  return (
    <div className="shell">
      <aside className="workspace-sidebar jauvi-sidebar">
        <Link to="/" className="brand" aria-label="JAUVI HEALTH home">
          <JauviLogo variant="icon" theme="dark" size={34} />
          <span>
            <strong>JAUVI HEALTH</strong>
            <small>{mode === 'simple' ? 'Simple mode' : 'Professional mode'}</small>
          </span>
        </Link>
        <nav aria-label="Main modules">
          <div className="nav-group">
            <div className="nav-label">10 Main Modules</div>
            {modules.map(({ path, name, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                <Icon size={17} />
                <span className="nav-name">{name}</span>
              </NavLink>
            ))}
          </div>
        </nav>
        <div className="aside-note">
          <FlaskConical size={18} />
          <span>Research use only · Not diagnostic</span>
        </div>
      </aside>
      <main>
        <header>
          <div className="breadcrumb">
            <ClipboardList size={16} />
            <span>JAUVI HEALTH</span>
            <b>/</b>
            <strong>{current}</strong>
          </div>
          <div className="header-controls">
            <button
              type="button"
              className="mode-toggle"
              onClick={toggleMode}
              aria-label={`Switch to ${mode === 'simple' ? 'Professional' : 'Simple'} mode`}
            >
              {mode === 'simple' ? 'Simple Mode' : 'Professional Mode'}
            </button>
            <span className={'status ' + connection.toLowerCase()}>● API {connection}</span>
          </div>
        </header>
        <div className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/welcome" element={<ProjectHome />} />
            <Route
              path="/assessment"
              element={
                <Heading
                  title="AI Risk Assessment"
                  eyebrow="MODULE 6 · SEPARATE ADULT & NEONATAL WORKFLOWS"
                  description="Adult binary ILPD research classification with SHAP, or a separate guideline-reference neonatal checklist."
                >
                  <AssessmentHub onResult={setResult} />
                </Heading>
              }
            />
            <Route
              path="/assessment/result"
              element={
                <Heading title="Assessment result" eyebrow="CLASSIFICATION" description="Model output and SHAP feature contributions.">
                  {result ? (
                    <ContributionResult result={result} />
                  ) : (
                    <Card>
                      <p>No result is available in this session.</p>
                      <Button asChild><Link to="/assessment">Open assessment</Link></Button>
                    </Card>
                  )}
                </Heading>
              }
            />
            <Route
              path="/population"
              element={
                <Heading
                  title="Global Jaundice Intelligence"
                  eyebrow="MODULE 2 · WHO ESTIMATES"
                  description="Explore independent WHO cirrhosis mortality estimates separated from individual patient records."
                >
                  <Population />
                </Heading>
              }
            />
            <Route
              path="/patients"
              element={
                <Heading
                  title="Smart Patient & Newborn Registration"
                  eyebrow="MODULE 3 · PROFILES & RBAC"
                  description="Manage adult, child, and newborn profiles securely with authentication and explicit consent."
                >
                  <Patients />
                </Heading>
              }
            />
            <Route
              path="/camera"
              element={
                <Heading
                  title="Multi-Region Camera Screening"
                  eyebrow="MODULE 4 · EXPERIMENTAL OBSERVATION"
                  description="Live browser camera capture with image-quality checks and non-diagnostic color-space observations."
                >
                  <CameraScreening />
                </Heading>
              }
            />
            <Route
              path="/reports"
              element={
                <Heading
                  title="Smart Medical Report Scanner"
                  eyebrow="MODULE 5 · LAB EXTRACTION & REVIEW"
                  description="Validate medical reports, extract key liver panel values, verify units manually, and save append-only snapshots."
                >
                  <ReportScanner />
                </Heading>
              }
            />
            <Route
              path="/monitoring"
              element={
                <Heading
                  title="Patient Monitoring & Early Alerts"
                  eyebrow="MODULE 7 · TIMELINE & TRENDS"
                  description="Track longitudinal liver lab readings, visualize trends, and review abnormal-value alerts."
                >
                  <Monitoring />
                </Heading>
              }
            />
            <Route
              path="/assistant"
              element={
                <Heading
                  title="AI Health Assistant & Education"
                  eyebrow="MODULE 8 · CITED KNOWLEDGE BASE"
                  description="Plain-language explanations of jaundice, bilirubin, lab panels, and newborn awareness with source references."
                >
                  <Assistant />
                </Heading>
              }
            />
            <Route
              path="/research"
              element={
                <Heading
                  title="Research, Fairness & Explainable AI"
                  eyebrow="MODULE 9 · RELIABILITY & FAIRNESS"
                  description="Multimodal research dimensions, JAUVI Reliability Scorecard, and SHAP explainability links."
                >
                  <ResearchFairness />
                </Heading>
              }
            />
            <Route
              path="/portal"
              element={
                <Heading
                  title="Healthcare Management Portal"
                  eyebrow="MODULE 9 · ROLE-BASED WORKSPACES"
                  description="Dedicated views for doctors, nurses, hospitals, and de-identified medical researchers."
                >
                  <Portal />
                </Heading>
              }
            />
            <Route
              path="/admin"
              element={
                <Heading
                  title="Administration & Research Intelligence"
                  eyebrow="MODULE 10 · GOVERNANCE & MONITORING"
                  description="System health, RBAC roles, model evaluation monitoring, and research exports."
                >
                  <Admin />
                </Heading>
              }
            />
            <Route path="/performance" element={<Heading title="Model performance" eyebrow="EVALUATION" description="Measured results from the held-out ILPD partition."><Performance /></Heading>} />
            <Route path="/explainability" element={<Heading title="Explainability" eyebrow="MODEL RESEARCH" description="Explore SHAP contributions and feature importance."><Explainability /></Heading>} />
            <Route path="/history" element={<History />} />
            <Route path="/history/:id" element={<HistoryDetail />} />
            <Route path="/methodology" element={<Methodology />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <footer>JAUVI HEALTH — See the Signs. Understand the Risk. Take Action. · Research prototype, not for clinical diagnosis.</footer>
        </div>
      </main>
    </div>
  )
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  render() {
    if (this.state.hasError) {
      return (
        <main style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
          <h1>JAUVI HEALTH</h1>
          <p>The workspace encountered an unexpected display error. Refresh the page or try again when the backend API is connected.</p>
        </main>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <ModeProvider>
      <BrowserRouter>
        <Workspace />
      </BrowserRouter>
    </ModeProvider>
  </AppErrorBoundary>,
)

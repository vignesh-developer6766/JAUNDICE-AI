import { Component, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { healthApi, type HealthResponse } from './api'
import { Activity, BarChart3, BookOpen, ClipboardList, FileClock, FlaskConical, Globe2, Home, LayoutDashboard, Stethoscope } from 'lucide-react'
import { type Explanation } from './api'
import { Button, Card } from './components/ui'
import Dashboard from './pages/Dashboard'
import ProjectHome from './pages/ProjectHome'
import AssessmentForm, { ContributionResult } from './pages/Assessment'
import Performance from './pages/Performance'
import Explainability from './pages/Explainability'
import History, { HistoryDetail } from './pages/History'
import Methodology from './pages/Methodology'
import Population from './Population'
import './tailwind.css'
import './style.css'
import './workspace.css'

const groups = [
  { title: 'Workspace', links: [
    { path: '/', name: 'Dashboard', icon: LayoutDashboard },
    { path: '/assessment', name: 'Assessment', icon: Stethoscope },
    { path: '/population', name: 'Population', icon: Globe2 },
    { path: '/history', name: 'History', icon: FileClock },
  ] },
  { title: 'Model research', links: [
    { path: '/performance', name: 'Performance', icon: BarChart3 },
    { path: '/explainability', name: 'Explainability', icon: Activity },
    { path: '/methodology', name: 'Methodology', icon: BookOpen },
    { path: '/welcome', name: 'Project home', icon: Home },
  ] },
]

function Heading({ title, eyebrow, description, children }: { title: string; eyebrow: string; description: string; children: ReactNode }) {
  return <><div className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{children}</>
}

function Workspace() {
  const location = useLocation()
  const [result, setResult] = useState<Explanation | null>(null)
  const [connection, setConnection] = useState<'Checking' | 'Connected' | 'Offline'>('Checking')
  useEffect(() => { healthApi.get<HealthResponse>('/health').then(() => setConnection('Connected')).catch(() => setConnection('Offline')) }, [])
  const current = groups.flatMap(g => g.links).find(l => l.path !== '/' && location.pathname.startsWith(l.path))?.name ?? 'Dashboard'
  return <div className="shell"><aside className="workspace-sidebar">
    <Link to="/welcome" className="brand"><span className="brand-icon"><Activity size={24} /></span><span><strong>Jaundice AI</strong><small>Research workspace</small></span></Link>
    <nav aria-label="Workspace navigation">{groups.map(group => <div className="nav-group" key={group.title}>
      <div className="nav-label">{group.title}</div>{group.links.map(({ path, name, icon: Icon }) =>
        <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => isActive ? 'active' : ''}><Icon size={18} />{name}</NavLink>)}
    </div>)}</nav>
    <div className="aside-note"><FlaskConical size={19} /><span>Research use only</span></div></aside>
    <main><header><div className="breadcrumb"><ClipboardList size={16} /><span>Research workspace</span><b>/</b><strong>{current}</strong></div>
      <span className={'status ' + connection.toLowerCase()}>● API {connection}</span></header>
      <div className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/welcome" element={<ProjectHome />} />
          <Route path="/assessment" element={<Heading title="Patient assessment" eyebrow="CLASSIFICATION" description="Enter the ten ILPD research features to explore a model result."><AssessmentForm onResult={setResult} /></Heading>} />
          <Route path="/assessment/result" element={<Heading title="Assessment result" eyebrow="CLASSIFICATION" description="Model output and feature contributions.">
            {result ? <ContributionResult result={result} /> : <Card><p>No result is available in this session.</p><Button asChild><Link to="/assessment">Open assessment</Link></Button></Card>}</Heading>} />
          <Route path="/population" element={<Heading title="Population analytics" eyebrow="WHO ESTIMATES" description="Explore independent cirrhosis mortality estimates."><Population /></Heading>} />
          <Route path="/performance" element={<Heading title="Model performance" eyebrow="EVALUATION" description="Measured results from the held-out ILPD partition."><Performance /></Heading>} />
          <Route path="/explainability" element={<Heading title="Explainability" eyebrow="MODEL RESEARCH" description="Explore SHAP contributions and feature importance."><Explainability /></Heading>} />
          <Route path="/history" element={<History />} />
          <Route path="/history/:id" element={<HistoryDetail />} />
          <Route path="/methodology" element={<Methodology />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <footer>Research prototype · Not for clinical decision-making</footer>
      </div></main></div>
}

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  render() {
    if (this.state.hasError) {
      return <main style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
        <h1>Jaundice AI</h1>
        <p>The workspace encountered an unexpected display error. Refresh the page or try again when the backend API is connected.</p>
      </main>
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(<AppErrorBoundary><BrowserRouter><Workspace /></BrowserRouter></AppErrorBoundary>)

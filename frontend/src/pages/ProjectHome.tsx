import { Link } from 'react-router-dom'
import { Activity, ArrowRight, BookOpen, Globe2, Stethoscope } from 'lucide-react'
import { Button, Card } from '../components/ui'

export default function ProjectHome() {
  return <><section className="welcome-hero"><div className="welcome-copy"><div className="eyebrow">JAUNDICE AI RESEARCH</div>
    <h1>Liver disease research workspace</h1><p>Explore ILPD classification, model explanations and independent WHO mortality estimates in a unified research dashboard.</p>
    <Button asChild><Link to="/">Open dashboard <ArrowRight size={17} /></Link></Button></div>
    <svg className="welcome-art" viewBox="0 0 240 210" aria-hidden="true"><circle cx="120" cy="105" r="88" fill="none" stroke="#9ccbb7" strokeWidth="1.5" />
      <circle cx="120" cy="105" r="65" fill="#d1ecdd" stroke="#83bca6" /><path d="M56 108h32l13-30 18 56 17-40 10 14h39" fill="none" stroke="#167660" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="48" cy="61" r="6" fill="#28856e" /><circle cx="188" cy="161" r="5" fill="#63aa8f" /></svg></section>
    <div className="home-cards">{[
      { icon: Stethoscope, title: 'Patient classification', text: 'Explore an ILPD research classification and its feature contributions.', path: '/assessment' },
      { icon: Globe2, title: 'Population analytics', text: 'Compare WHO cirrhosis mortality estimates across places and groups.', path: '/population' },
      { icon: BookOpen, title: 'Methodology', text: 'Review the data, model approach and limitations.', path: '/methodology' },
    ].map(({ icon: Icon, title, text, path }) => <Card key={title}><div className="stat-icon"><Icon size={20} /></div><h2>{title}</h2><p>{text}</p>
      <Button asChild variant="ghost"><Link to={path}>Explore <ArrowRight size={15} /></Link></Button></Card>)}</div>
    <div className="research-note"><Activity size={19} /><span>For research and education. Classification probabilities do not estimate personal mortality.</span></div></>
}

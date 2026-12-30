import { useEffect, useState, type FormEvent } from 'react'
import { Baby, Lock, LogOut, ShieldCheck, UserPlus } from 'lucide-react'
import { api } from '../api'
import { Button, Card } from '../components/ui'

interface AuthUser {
  id: string
  email: string
  full_name: string
  role: string
}

interface PatientSummary {
  id: string
  full_name: string
  age_years: number
  gender: string
  country: string
  previous_jaundice: boolean
}

interface NewbornSummary {
  id: string
  baby_identifier: string
  date_of_birth: string
  gestational_age_weeks: number
  birth_weight_grams: number
  mothers_blood_group: string
}

export default function Patients() {
  const [token, setToken] = useState<string | null>(() => {
    try { return window.sessionStorage.getItem('jauvi_token') } catch { return null }
  })
  const [user, setUser] = useState<AuthUser | null>(null)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [tab, setTab] = useState<'adult' | 'child' | 'newborn'>('adult')
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'patient' | 'parent_caregiver' | 'general_public'>('patient')
  const [patients, setPatients] = useState<PatientSummary[]>([])
  const [newborns, setNewborns] = useState<NewbornSummary[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [pName, setPName] = useState('')
  const [pAge, setPAge] = useState('')
  const [pGender, setPGender] = useState<'Female' | 'Male' | 'Other' | 'Prefer not to say'>('Female')
  const [pCountry, setPCountry] = useState('')
  const [pSymptoms, setPSymptoms] = useState('')
  const [pCaregiver, setPCaregiver] = useState('')
  const [pConsent, setPConsent] = useState(false)

  const [bId, setBId] = useState('')
  const [bDob, setBDob] = useState('')
  const [bTime, setBTime] = useState('')
  const [bGender, setBGender] = useState<'Female' | 'Male' | 'Other'>('Female')
  const [bGa, setBGa] = useState('')
  const [bWeight, setBWeight] = useState('')
  const [bBlood, setBBlood] = useState('')
  const [bFeeding, setBFeeding] = useState('')
  const [bConsent, setBConsent] = useState(false)

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : undefined

  async function refreshRecords(activeToken: string) {
    const headers = { Authorization: `Bearer ${activeToken}` }
    const [meRes, pRes, nRes] = await Promise.allSettled([
      api.get<AuthUser>('/auth/me', { headers }),
      api.get<{ items: PatientSummary[] }>('/patients', { headers }),
      api.get<{ items: NewbornSummary[] }>('/newborns', { headers }),
    ])
    if (meRes.status === 'fulfilled') setUser(meRes.value.data)
    else { signOut(); return }
    if (pRes.status === 'fulfilled' && Array.isArray(pRes.value.data?.items)) setPatients(pRes.value.data.items)
    if (nRes.status === 'fulfilled' && Array.isArray(nRes.value.data?.items)) setNewborns(nRes.value.data.items)
  }

  useEffect(() => {
    if (token) refreshRecords(token)
  }, [token])

  function saveSession(nextToken: string, nextUser: AuthUser) {
    setToken(nextToken)
    setUser(nextUser)
    try { window.sessionStorage.setItem('jauvi_token', nextToken) } catch { /* ignore */ }
  }

  function signOut() {
    setToken(null)
    setUser(null)
    setPatients([])
    setNewborns([])
    try { window.sessionStorage.removeItem('jauvi_token') } catch { /* ignore */ }
  }

  async function submitAuth(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setMessage(null)
    try {
      const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login'
      const body = authMode === 'register'
        ? { email, full_name: fullName, password, role }
        : { email, password }
      const res = await api.post<{ access_token: string; user: AuthUser }>(endpoint, body)
      saveSession(res.data.access_token, res.data.user)
      setPassword('')
      setMessage(authMode === 'register' ? 'Account created and signed in.' : 'Signed in successfully.')
    } catch {
      setError('Authentication failed. Check your credentials and confirm the backend API is connected.')
    }
  }

  async function submitPatient(event: FormEvent) {
    event.preventDefault()
    if (!authHeaders) return
    setError(null)
    setMessage(null)
    try {
      await api.post('/patients', {
        full_name: pName,
        age_years: Number(pAge),
        gender: pGender,
        country: pCountry,
        symptoms: pSymptoms,
        family_history: tab === 'child' && pCaregiver ? `Caregiver: ${pCaregiver}` : '',
        consent_given: pConsent,
      }, { headers: authHeaders })
      setPName(''); setPAge(''); setPCountry(''); setPSymptoms(''); setPCaregiver(''); setPConsent(false)
      setMessage(tab === 'child' ? 'Child profile saved securely.' : 'Adult profile saved securely.')
      if (token) await refreshRecords(token)
    } catch {
      setError('Could not save patient profile. Confirm explicit consent is checked and fields are valid.')
    }
  }

  async function submitNewborn(event: FormEvent) {
    event.preventDefault()
    if (!authHeaders) return
    setError(null)
    setMessage(null)
    try {
      await api.post('/newborns', {
        baby_identifier: bId,
        date_of_birth: bDob,
        birth_time: bTime,
        gender: bGender,
        gestational_age_weeks: Number(bGa),
        birth_weight_grams: Number(bWeight),
        mothers_blood_group: bBlood,
        feeding_info: bFeeding,
        consent_given: bConsent,
      }, { headers: authHeaders })
      setBId(''); setBDob(''); setBTime(''); setBGa(''); setBWeight(''); setBBlood(''); setBFeeding(''); setBConsent(false)
      setMessage('Newborn profile saved securely.')
      if (token) await refreshRecords(token)
    } catch {
      setError('Could not save newborn profile. Confirm guardian consent is checked and fields are valid.')
    }
  }

  if (!token || !user) {
    return (
      <Card>
        <div className="section-heading">
          <div>
            <h2><Lock size={18} /> Sign in to manage profiles</h2>
            <p>Patient and newborn records require authentication and explicit consent.</p>
          </div>
          <ShieldCheck size={20} />
        </div>
        <div className="quick-links" style={{ marginBottom: 16 }}>
          <Button type="button" variant={authMode === 'login' ? 'default' : 'secondary'} onClick={() => setAuthMode('login')}>Sign in</Button>
          <Button type="button" variant={authMode === 'register' ? 'default' : 'secondary'} onClick={() => setAuthMode('register')}>Create account</Button>
        </div>
        <form onSubmit={submitAuth} className="assessment-form">
          {authMode === 'register' && (
            <>
              <label>Full name<input required value={fullName} onChange={e => setFullName(e.target.value)} /></label>
              <label>Account type
                <select value={role} onChange={e => setRole(e.target.value as 'patient' | 'parent_caregiver' | 'general_public')}>
                  <option value="patient">Patient</option>
                  <option value="parent_caregiver">Parent / Caregiver</option>
                  <option value="general_public">General User</option>
                </select>
              </label>
            </>
          )}
          <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label>Password<input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} /></label>
          <Button type="submit">{authMode === 'register' ? 'Register account' : 'Sign in'}</Button>
        </form>
        {error && <p role="alert" style={{ color: '#b42318', marginTop: 12 }}>{error}</p>}
        {message && <p style={{ color: '#087F8C', marginTop: 12 }}>{message}</p>}
      </Card>
    )
  }

  return (
    <div className="patients-module">
      <Card>
        <div className="section-heading">
          <div>
            <h2>Signed in as {user.full_name}</h2>
            <p>Role: {user.role} · {user.email}</p>
          </div>
          <Button type="button" variant="secondary" onClick={signOut}><LogOut size={15} /> Sign out</Button>
        </div>
        <div className="quick-links" style={{ marginBottom: 16 }}>
          <Button type="button" variant={tab === 'adult' ? 'default' : 'secondary'} onClick={() => setTab('adult')}><UserPlus size={15} /> Adult Profile</Button>
          <Button type="button" variant={tab === 'child' ? 'default' : 'secondary'} onClick={() => setTab('child')}><UserPlus size={15} /> Child Profile</Button>
          <Button type="button" variant={tab === 'newborn' ? 'default' : 'secondary'} onClick={() => setTab('newborn')}><Baby size={15} /> Newborn Profile</Button>
        </div>

        {tab === 'adult' || tab === 'child' ? (
          <form onSubmit={submitPatient} className="assessment-form">
            <label>Full name<input required value={pName} onChange={e => setPName(e.target.value)} /></label>
            <label>Age (years)<input type="number" min={0} max={tab === 'child' ? 17 : 130} required value={pAge} onChange={e => setPAge(e.target.value)} /></label>
            <label>Gender
              <select value={pGender} onChange={e => setPGender(e.target.value as typeof pGender)}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </label>
            {tab === 'child' && (
              <label>Parent / caregiver name<input required value={pCaregiver} onChange={e => setPCaregiver(e.target.value)} /></label>
            )}
            <label>Country<input value={pCountry} onChange={e => setPCountry(e.target.value)} /></label>
            <label>Symptoms (optional)<input value={pSymptoms} onChange={e => setPSymptoms(e.target.value)} /></label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={pConsent} onChange={e => setPConsent(e.target.checked)} />
              I give explicit consent to store this {tab === 'child' ? 'child' : 'adult'} research profile.
            </label>
            <Button type="submit">{tab === 'child' ? 'Save child profile' : 'Save adult profile'}</Button>
          </form>
        ) : (
          <form onSubmit={submitNewborn} className="assessment-form">
            <label>Baby identifier<input required value={bId} onChange={e => setBId(e.target.value)} /></label>
            <label>Date of birth<input type="date" required value={bDob} onChange={e => setBDob(e.target.value)} /></label>
            <label>Exact birth time<input type="time" value={bTime} onChange={e => setBTime(e.target.value)} /></label>
            <label>Gender
              <select value={bGender} onChange={e => setBGender(e.target.value as typeof bGender)}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label>Gestational age (weeks)<input type="number" step="0.1" min={22} max={45} required value={bGa} onChange={e => setBGa(e.target.value)} /></label>
            <label>Birth weight (grams)<input type="number" min={300} max={8000} required value={bWeight} onChange={e => setBWeight(e.target.value)} /></label>
            <label>Mother’s blood group<input value={bBlood} onChange={e => setBBlood(e.target.value)} placeholder="e.g. O+" /></label>
            <label>Feeding information<input value={bFeeding} onChange={e => setBFeeding(e.target.value)} placeholder="e.g. Breastfeeding" /></label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={bConsent} onChange={e => setBConsent(e.target.checked)} />
              I give explicit guardian consent to store this newborn profile.
            </label>
            <Button type="submit">Save newborn profile</Button>
          </form>
        )}
        {error && <p role="alert" style={{ color: '#b42318', marginTop: 12 }}>{error}</p>}
        {message && <p style={{ color: '#087F8C', marginTop: 12 }}>{message}</p>}
      </Card>

      <div className="dashboard-charts">
        <Card>
          <h2>Saved adult & child profiles ({patients.length})</h2>
          {patients.length ? (
            <ul>{patients.map(p => <li key={p.id}>{p.full_name} — {p.age_years} yrs, {p.gender}</li>)}</ul>
          ) : <p>No adult or child profiles recorded yet.</p>}
        </Card>
        <Card>
          <h2>Saved newborn profiles ({newborns.length})</h2>
          {newborns.length ? (
            <ul>{newborns.map(n => <li key={n.id}>{n.baby_identifier} — {n.gestational_age_weeks} wks, {n.birth_weight_grams} g</li>)}</ul>
          ) : <p>No newborn profiles recorded yet.</p>}
        </Card>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { api, type PopulationOptions as Options, type PopulationRow as Row, type PopulationOverview as Overview, type PopulationItems as Items } from './api'
import './population.css'


const count = (n: number) => Math.round(n).toLocaleString()

function Bars({ title, rows, label, value, rate }: { title: string; rows: Row[]; label: (row: Row) => string; value: (row: Row) => number | null; rate: boolean }) {
  const max = Math.max(1, ...rows.map(value).filter((v): v is number => v !== null))
  return <section className="panel population-chart"><h2>{title}</h2>
    {rows.length === 0 ? <p>No matching estimates.</p> : <div className="population-bars">{rows.map(row => <div className="population-bar" key={label(row)}>
      <span>{label(row)}</span><div className="bar-track"><i className="positive" style={{ width: `${(value(row) ?? 0) / max * 100}%` }} /></div><strong>{value(row) === null ? '—' : rate ? value(row)!.toFixed(2) : count(value(row)!)}</strong>
    </div>)}</div>}
  </section>
}

export default function Population() {
  const [options, setOptions] = useState<Options | null>(null)
  const [year, setYear] = useState(2023)
  const [country, setCountry] = useState('')
  const [age, setAge] = useState('All ages')
  const [sex, setSex] = useState('Both sexes')
  const [measure, setMeasure] = useState<'deaths' | 'crude_rate'>('deaths')
  const [data, setData] = useState<{ overview: Overview; countries: Row[]; trends: Row[]; ages: Row[]; sexes: Row[] } | null>(null)
  const [error, setError] = useState(false)
  useEffect(() => { api.get<Options>('/analytics/options').then(r => setOptions(r.data)).catch(() => setError(true)) }, [])
  useEffect(() => {
    let current = true
    const common = { country: country || undefined, age_group: age, sex }
    setData(null); setError(false)
    Promise.all([
      api.get<Overview>('/analytics/overview', { params: { ...common, year } }),
      api.get<Items>('/analytics/countries', { params: { ...common, year } }),
      api.get<Items>('/analytics/trends', { params: common }),
      api.get<Items>('/analytics/age-groups', { params: { country: country || undefined, year, sex } }),
      api.get<Items>('/analytics/gender', { params: { country: country || undefined, year, age_group: age } }),
    ]).then(([overview, countries, trends, ages, sexes]) => {
      if (current) setData({ overview: overview.data, countries: countries.data.items, trends: trends.data.items, ages: ages.data.items, sexes: sexes.data.items })
    }).catch(() => { if (current) setError(true) })
    return () => { current = false }
  }, [year, country, age, sex])
  const measureLabel = measure === 'deaths' ? 'estimated deaths' : 'crude rate per 100,000'
  const value = (row: Row) => row[measure] ?? null
  return <><section className="panel"><h2>Cirrhosis mortality</h2><p>WHO Global Health Estimates 2023. Estimated deaths from cirrhosis of the liver, cause code 1230.</p>
    <div className="form-grid population-filters">
      <label>Year<select value={year} onChange={e => setYear(Number(e.target.value))}>{(options?.years ?? [2023]).map(y => <option key={y}>{y}</option>)}</select></label>
      <label>Country<select value={country} onChange={e => setCountry(e.target.value)}><option value="">All covered countries</option>{options?.countries.map(c => <option key={c.iso3} value={c.iso3}>{c.name}</option>)}</select></label>
      <label>Age group<select value={age} onChange={e => setAge(e.target.value)}>{(options?.age_groups ?? ['All ages']).map(a => <option key={a}>{a}</option>)}</select></label>
      <label>Sex<select value={sex} onChange={e => setSex(e.target.value)}>{(options?.sexes ?? ['Both sexes']).map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Chart measure<select value={measure} onChange={e => setMeasure(e.target.value as 'deaths' | 'crude_rate')}><option value="deaths">Estimated deaths</option><option value="crude_rate">Crude rate per 100,000</option></select></label>
    </div>
    {error ? <p role="status" className="notice">Population estimates are unavailable.</p> : !data ? <p role="status">Loading estimates…</p> : data.overview.summary ?
      <div className="population-stats"><div><small>Estimated deaths</small><strong>{count(data.overview.summary.deaths)}</strong></div>
        <div><small>Crude rate per 100,000</small><strong>{data.overview.summary.crude_rate?.toFixed(1) ?? '—'}</strong></div>
        <div><small>Age-standardized rate</small><strong>{data.overview.summary.age_standardized_rate?.toFixed(1) ?? '—'}</strong></div>
        <div><small>Countries covered</small><strong>{data.overview.summary.countries_covered}</strong></div></div> : <p>No estimates match these filters.</p>}
    <p>Age-standardized rates are shown for individual countries at all ages. Counts are estimates and may be fractional before rounding.</p></section>
    {data && <div className="population-charts">
      <Bars title={`Country ranking · ${measureLabel}`} rows={[...data.countries].sort((a, b) => (value(b) ?? -Infinity) - (value(a) ?? -Infinity)).slice(0, 10)} label={r => r.country ?? ''} value={value} rate={measure === 'crude_rate'} />
      <Bars title={`Trend · ${measureLabel}`} rows={data.trends} label={r => String(r.year)} value={value} rate={measure === 'crude_rate'} />
      <Bars title={`Age distribution · ${measureLabel}`} rows={data.ages} label={r => r.age_group ?? ''} value={value} rate={measure === 'crude_rate'} />
      <Bars title={`Sex comparison · ${measureLabel}`} rows={data.sexes} label={r => r.sex ?? ''} value={value} rate={measure === 'crude_rate'} />
    </div>}
  </>
}



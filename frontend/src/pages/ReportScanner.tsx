import { useState, type ChangeEvent } from 'react'
import { CheckCircle2, FileText, ShieldAlert, Upload } from 'lucide-react'
import { Button, Card } from '../components/ui'

interface LabFieldDef {
  key: string
  label: string
  defaultUnit: string
  pattern: RegExp
}

const LAB_FIELDS: LabFieldDef[] = [
  { key: 'total_bilirubin', label: 'Total Bilirubin', defaultUnit: 'mg/dL', pattern: /total\s*bilirubin[:\s=-]*(\d+(?:\.\d+)?)\s*(mg\/dL|umol\/L|µmol\/L)?/i },
  { key: 'direct_bilirubin', label: 'Direct Bilirubin', defaultUnit: 'mg/dL', pattern: /direct\s*bilirubin[:\s=-]*(\d+(?:\.\d+)?)\s*(mg\/dL|umol\/L|µmol\/L)?/i },
  { key: 'indirect_bilirubin', label: 'Indirect Bilirubin', defaultUnit: 'mg/dL', pattern: /indirect\s*bilirubin[:\s=-]*(\d+(?:\.\d+)?)\s*(mg\/dL|umol\/L|µmol\/L)?/i },
  { key: 'alt', label: 'ALT (SGPT)', defaultUnit: 'U/L', pattern: /\b(?:ALT|SGPT)[:\s=-]*(\d+(?:\.\d+)?)\s*(U\/L|IU\/L)?/i },
  { key: 'ast', label: 'AST (SGOT)', defaultUnit: 'U/L', pattern: /\b(?:AST|SGOT)[:\s=-]*(\d+(?:\.\d+)?)\s*(U\/L|IU\/L)?/i },
  { key: 'alp', label: 'ALP', defaultUnit: 'U/L', pattern: /\b(?:ALP|Alkaline\s*Phosphatase)[:\s=-]*(\d+(?:\.\d+)?)\s*(U\/L|IU\/L)?/i },
  { key: 'ggt', label: 'GGT', defaultUnit: 'U/L', pattern: /\bGGT[:\s=-]*(\d+(?:\.\d+)?)\s*(U\/L|IU\/L)?/i },
  { key: 'albumin', label: 'Albumin', defaultUnit: 'g/dL', pattern: /\bAlbumin[:\s=-]*(\d+(?:\.\d+)?)\s*(g\/dL|g\/L)?/i },
  { key: 'inr', label: 'INR', defaultUnit: 'ratio', pattern: /\bINR[:\s=-]*(\d+(?:\.\d+)?)/i },
  { key: 'creatinine', label: 'Creatinine', defaultUnit: 'mg/dL', pattern: /\bCreatinine[:\s=-]*(\d+(?:\.\d+)?)\s*(mg\/dL|umol\/L|µmol\/L)?/i },
  { key: 'cbc_hemoglobin', label: 'CBC (Hemoglobin)', defaultUnit: 'g/dL', pattern: /\b(?:CBC|Hemoglobin|Hb)[:\s=-]*(\d+(?:\.\d+)?)\s*(g\/dL|g\/L)?/i },
]

const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png'])
const MAX_BYTES = 10 * 1024 * 1024

interface SavedReport {
  id: string
  fileName: string
  reportDate: string
  verifiedAt: string
  values: Record<string, { value: string; unit: string }>
}

function emptyValues() {
  const map: Record<string, { value: string; unit: string }> = {}
  for (const field of LAB_FIELDS) map[field.key] = { value: '', unit: field.defaultUnit }
  return map
}

export default function ReportScanner() {
  const [fileName, setFileName] = useState('')
  const [fileError, setFileError] = useState<string | null>(null)
  const [rawText, setRawText] = useState('')
  const [reportDate, setReportDate] = useState('')
  const [values, setValues] = useState<Record<string, { value: string; unit: string }>>(emptyValues)
  const [verified, setVerified] = useState(false)
  const [history, setHistory] = useState<SavedReport[]>([])
  const [notice, setNotice] = useState<string | null>(null)

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setFileError(null)
    setNotice(null)
    const file = event.target.files?.[0]
    if (!file) return
    const validExt = /\.(pdf|jpe?g|png)$/i.test(file.name)
    if (!ALLOWED_TYPES.has(file.type) && !validExt) {
      setFileError('Unsupported file format. Please select a PDF, JPG, JPEG, or PNG report.')
      setFileName('')
      return
    }
    if (file.size > MAX_BYTES) {
      setFileError('File exceeds the 10 MB limit. Please upload a smaller scan.')
      setFileName('')
      return
    }
    setFileName(file.name)
    setNotice('File validated locally. Paste OCR/report text below or enter values manually for verification. Automated server-side OCR is not yet enabled on the free client tier.')
  }

  function parseReportText() {
    setNotice(null)
    const next = { ...values }
    let matchedCount = 0
    for (const field of LAB_FIELDS) {
      const m = rawText.match(field.pattern)
      if (m) {
        next[field.key] = { value: m[1], unit: m[2] || field.defaultUnit }
        matchedCount += 1
      }
    }
    const dateMatch = rawText.match(/(\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4})/)
    if (dateMatch && !reportDate) setReportDate(dateMatch[1])
    setValues(next)
    setVerified(false)
    setNotice(`Extracted ${matchedCount} of ${LAB_FIELDS.length} parameters. Please verify every number and unit before saving.`)
  }

  function updateField(key: string, part: 'value' | 'unit', val: string) {
    setVerified(false)
    setValues(prev => ({ ...prev, [key]: { ...prev[key], [part]: val } }))
  }

  function saveVerifiedReport() {
    if (!verified) {
      setNotice('Please confirm that you verified the values against your original lab report.')
      return
    }
    const entry: SavedReport = {
      id: `rpt-${Date.now()}`,
      fileName: fileName || 'Manual entry',
      reportDate: reportDate || 'Unspecified',
      verifiedAt: new Date().toISOString(),
      values: { ...values },
    }
    // Append-only history: never automatically overwrites existing records.
    setHistory(prev => [entry, ...prev])
    setNotice('Verified report saved to session history without overwriting previous records.')
    setVerified(false)
  }

  const missingCount = LAB_FIELDS.filter(f => !values[f.key]?.value.trim()).length

  return (
    <div className="report-scanner">
      <div className="safety-callout">
        <ShieldAlert size={18} />
        <span>
          <strong>Verification required:</strong> Automated extraction can misread decimals or units. Always review values against the original lab report before saving. Existing records are never overwritten automatically.
        </span>
      </div>

      <Card>
        <h2><Upload size={18} /> 1. Select medical report (PDF, JPG, JPEG, PNG — max 10 MB)</h2>
        <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={handleFileChange} aria-label="Upload medical report" />
        {fileName && <p style={{ marginTop: 8 }}>Selected file: <strong>{fileName}</strong></p>}
        {fileError && <p role="alert" style={{ color: '#b42318', marginTop: 8 }}>{fileError}</p>}

        <label style={{ display: 'block', marginTop: 14 }}>
          Report text (paste OCR output or lab summary to auto-extract values)
          <textarea
            rows={4}
            value={rawText}
            onChange={e => setRawText(e.target.value)}
            placeholder="Example: Date 2026-12-20 | Total Bilirubin: 2.1 mg/dL | Direct Bilirubin: 0.7 mg/dL | ALT: 48 U/L | AST: 42 U/L"
            style={{ width: '100%', marginTop: 6, padding: 10, borderRadius: 8, border: '1px solid #cbd5e1' }}
          />
        </label>
        <div className="quick-links" style={{ marginTop: 10 }}>
          <Button type="button" onClick={parseReportText} disabled={!rawText.trim()}>Extract parameters</Button>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            Report date:
            <input type="text" value={reportDate} onChange={e => setReportDate(e.target.value)} placeholder="YYYY-MM-DD" style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }} />
          </label>
        </div>
        {notice && <p role="status" style={{ color: '#087F8C', marginTop: 10 }}>{notice}</p>}
      </Card>

      <Card style={{ marginTop: 18 }}>
        <h2><FileText size={18} /> 2. Review & edit extracted parameters ({missingCount} missing)</h2>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr><th>Parameter</th><th>Value</th><th>Unit</th><th>Status</th></tr>
            </thead>
            <tbody>
              {LAB_FIELDS.map(field => {
                const entry = values[field.key]
                const entered = Boolean(entry.value.trim())
                return (
                  <tr key={field.key}>
                    <td>{field.label}</td>
                    <td>
                      <input
                        aria-label={`${field.label} value`}
                        value={entry.value}
                        onChange={e => updateField(field.key, 'value', e.target.value)}
                        style={{ width: 110, padding: '4px 8px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                      />
                    </td>
                    <td>
                      <input
                        aria-label={`${field.label} unit`}
                        value={entry.unit}
                        onChange={e => updateField(field.key, 'unit', e.target.value)}
                        style={{ width: 90, padding: '4px 8px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                      />
                    </td>
                    <td>{entered ? 'Entered' : 'Missing'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
          <input type="checkbox" checked={verified} onChange={e => setVerified(e.target.checked)} />
          I have verified all extracted values and units against the original laboratory report.
        </label>
        <div className="quick-links" style={{ marginTop: 12 }}>
          <Button type="button" onClick={saveVerifiedReport} disabled={!verified}>
            <CheckCircle2 size={16} /> Save verified report snapshot
          </Button>
        </div>
      </Card>

      <Card style={{ marginTop: 18 }}>
        <h2>3. Verified report history ({history.length})</h2>
        {history.length === 0 ? (
          <p>No verified reports saved in this session yet.</p>
        ) : (
          <ul>
            {history.map(item => (
              <li key={item.id}>
                <strong>{item.fileName}</strong> — Report date: {item.reportDate} · Saved: {item.verifiedAt.slice(0, 19).replace('T', ' ')} UTC
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

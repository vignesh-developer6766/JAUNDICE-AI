import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, CheckCircle2, ShieldAlert, TriangleAlert } from 'lucide-react'
import { Button, Card } from '../components/ui'

type RegionId = 'eyes' | 'face' | 'skin' | 'palms' | 'nails' | 'tongue'

interface RegionOption {
  id: RegionId
  label: string
  primary?: boolean
  guidance: string
}

const REGIONS: RegionOption[] = [
  { id: 'eyes', label: 'Eyes (sclera)', primary: true, guidance: 'Look slightly upward in even natural daylight so the white sclera is clearly visible without glare.' },
  { id: 'face', label: 'Face', guidance: 'Center your face evenly in soft neutral light. Avoid warm yellow indoor bulbs or harsh shadows.' },
  { id: 'skin', label: 'Skin (forearm / sternum)', guidance: 'Hold steady about 20–30 cm from the camera against a neutral background.' },
  { id: 'palms', label: 'Palms', guidance: 'Open your palm flat in even lighting with fingers slightly relaxed.' },
  { id: 'nails', label: 'Nails (optional)', guidance: 'Hold fingertips steadily within the frame under balanced lighting.' },
  { id: 'tongue', label: 'Tongue / oral (optional)', guidance: 'Ensure good neutral lighting; avoid colored drinks immediately before observation.' },
]

interface QualityReport {
  width: number
  height: number
  meanLuminance: number
  underexposedPct: number
  overexposedPct: number
  sharpnessScore: number
  warmCastWarning: boolean
  qualityLabel: 'Good' | 'Fair' | 'Poor'
  issues: string[]
  avgHue: number
  avgSaturation: number
  yellowBlueIndex: number
}

function analyzeFrame(canvas: HTMLCanvasElement): QualityReport {
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  const data = ctx.getImageData(0, 0, width, height).data

  const roiX0 = Math.floor(width * 0.25)
  const roiX1 = Math.floor(width * 0.75)
  const roiY0 = Math.floor(height * 0.25)
  const roiY1 = Math.floor(height * 0.75)

  let lumSum = 0
  let under = 0
  let over = 0
  let rSum = 0
  let gSum = 0
  let bSum = 0
  let count = 0
  let gradSum = 0
  let gradCount = 0

  for (let y = roiY0; y < roiY1; y += 2) {
    for (let x = roiX0; x < roiX1; x += 2) {
      const idx = (y * width + x) * 4
      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      const lum = 0.299 * r + 0.587 * g + 0.114 * b
      lumSum += lum
      if (lum < 25) under += 1
      if (lum > 240) over += 1
      rSum += r; gSum += g; bSum += b
      count += 1

      if (x + 2 < roiX1 && y + 2 < roiY1) {
        const rightIdx = (y * width + (x + 2)) * 4
        const downIdx = ((y + 2) * width + x) * 4
        const lumR = 0.299 * data[rightIdx] + 0.587 * data[rightIdx + 1] + 0.114 * data[rightIdx + 2]
        const lumD = 0.299 * data[downIdx] + 0.587 * data[downIdx + 1] + 0.114 * data[downIdx + 2]
        gradSum += Math.abs(lum - lumR) + Math.abs(lum - lumD)
        gradCount += 1
      }
    }
  }

  const meanLuminance = count ? lumSum / count : 0
  const underexposedPct = count ? (under / count) * 100 : 0
  const overexposedPct = count ? (over / count) * 100 : 0
  const sharpnessScore = gradCount ? gradSum / gradCount : 0
  const avgR = count ? rSum / count : 0
  const avgG = count ? gSum / count : 0
  const avgB = count ? bSum / count : 0

  // Experimental RGB -> HSV summary
  const rn = avgR / 255
  const gn = avgG / 255
  const bn = avgB / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const delta = max - min
  let avgHue = 0
  if (delta > 0) {
    if (max === rn) avgHue = 60 * (((gn - bn) / delta) % 6)
    else if (max === gn) avgHue = 60 * ((bn - rn) / delta + 2)
    else avgHue = 60 * ((rn - gn) / delta + 4)
    if (avgHue < 0) avgHue += 360
  }
  const avgSaturation = max === 0 ? 0 : (delta / max) * 100
  // Relative yellow-blue channel difference (NOT bilirubin concentration)
  const yellowBlueIndex = ((avgR + avgG) / 2) - avgB

  const issues: string[] = []
  if (width < 640 || height < 480) issues.push('Low resolution (aim for at least 640×480).')
  if (meanLuminance < 65 || underexposedPct > 25) issues.push('Image is too dark — move toward neutral daylight.')
  if (meanLuminance > 215 || overexposedPct > 20) issues.push('Image is overexposed — reduce glare or direct flash.')
  if (sharpnessScore < 6) issues.push('Image may be blurry — steady the camera and refocus.')
  const warmCastWarning = avgB > 0 && avgR / avgB > 1.35
  if (warmCastWarning) issues.push('Possible warm/yellow ambient lighting cast — results may be skewed.')

  const qualityLabel: 'Good' | 'Fair' | 'Poor' = issues.length === 0 ? 'Good' : issues.length <= 2 ? 'Fair' : 'Poor'

  return {
    width,
    height,
    meanLuminance,
    underexposedPct,
    overexposedPct,
    sharpnessScore,
    warmCastWarning,
    qualityLabel,
    issues,
    avgHue,
    avgSaturation,
    yellowBlueIndex,
  }
}

export default function CameraScreening() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [region, setRegion] = useState<RegionId>('eyes')
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [report, setReport] = useState<QualityReport | null>(null)

  const selectedRegion = REGIONS.find(r => r.id === region) ?? REGIONS[0]

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraActive(false)
  }

  useEffect(() => () => stopCamera(), [])

  async function startCamera() {
    setCameraError(null)
    setReport(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('This browser does not support live camera access. Use a modern HTTPS browser.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraActive(true)
    } catch {
      setCameraError('Camera permission was denied or no camera device is available.')
    }
  }

  function captureFrame() {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !cameraActive) return
    const width = video.videoWidth || 640
    const height = video.videoHeight || 480
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, width, height)
    setReport(analyzeFrame(canvas))
  }

  return (
    <div className="camera-module">
      <div className="safety-callout">
        <ShieldAlert size={18} />
        <span>
          <strong>Non-diagnostic observation only:</strong> Camera screening cannot measure serum bilirubin or diagnose jaundice.
          A normal-looking image <strong>cannot rule out jaundice</strong>. For newborns, camera observation must never replace TcB/TSB bilirubin testing.
        </span>
      </div>

      <Card>
        <h2>1. Select observation region</h2>
        <div className="quick-links" style={{ marginBottom: 14 }}>
          {REGIONS.map(item => (
            <Button
              key={item.id}
              type="button"
              variant={region === item.id ? 'default' : 'secondary'}
              onClick={() => setRegion(item.id)}
            >
              {item.label}{item.primary ? ' · Primary' : ''}
            </Button>
          ))}
        </div>
        <p><strong>Positioning guidance ({selectedRegion.label}):</strong> {selectedRegion.guidance}</p>

        <div className="quick-links" style={{ margin: '14px 0' }}>
          {!cameraActive ? (
            <Button type="button" onClick={startCamera}><Camera size={16} /> Start live camera</Button>
          ) : (
            <>
              <Button type="button" onClick={captureFrame}><CheckCircle2 size={16} /> Capture & analyze frame</Button>
              <Button type="button" variant="secondary" onClick={stopCamera}><CameraOff size={16} /> Stop camera</Button>
            </>
          )}
        </div>

        {cameraError && <p role="alert" style={{ color: '#b42318' }}>{cameraError}</p>}

        <div style={{ position: 'relative', maxWidth: 640, borderRadius: 12, overflow: 'hidden', background: '#0f172a' }}>
          <video ref={videoRef} playsInline muted style={{ width: '100%', display: cameraActive ? 'block' : 'none' }} />
          {!cameraActive && (
            <p style={{ color: '#cbd5e1', padding: '3rem 1rem', textAlign: 'center', margin: 0 }}>
              Live preview appears here after granting camera permission. Frames stay in your browser and are not uploaded.
            </p>
          )}
        </div>
        <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />
      </Card>

      {report && (
        <Card style={{ marginTop: 18 }}>
          <h2>2. Image quality & experimental visual observations</h2>
          <p>
            <strong>Image quality:</strong> {report.qualityLabel} ({report.width}×{report.height}, mean luminance {report.meanLuminance.toFixed(0)}/255, sharpness {report.sharpnessScore.toFixed(1)})
          </p>
          {report.issues.length > 0 ? (
            <ul className="planned-list">
              {report.issues.map(issue => (
                <li key={issue}><TriangleAlert size={14} style={{ display: 'inline', marginRight: 6 }} />{issue}</li>
              ))}
            </ul>
          ) : (
            <p style={{ color: '#087F8C' }}>No major brightness, blur, or warm-cast issues detected in the center region.</p>
          )}
          <div className="population-stats">
            <div><small>ROI Avg Hue (experimental)</small><strong>{report.avgHue.toFixed(1)}°</strong></div>
            <div><small>ROI Saturation (experimental)</small><strong>{report.avgSaturation.toFixed(1)}%</strong></div>
            <div><small>Yellow–Blue proxy (unitless)</small><strong>{report.yellowBlueIndex.toFixed(1)}</strong></div>
            <div><small>Under / Over exposed</small><strong>{report.underexposedPct.toFixed(1)}% / {report.overexposedPct.toFixed(1)}%</strong></div>
          </div>
          <p style={{ marginTop: 12 }}>
            <strong>Recommended next step:</strong> Raw color values depend heavily on skin tone, camera sensor, and room lighting.
            If you have concerns about yellowing or symptoms, arrange a professional medical evaluation and laboratory bilirubin test.
          </p>
        </Card>
      )}
    </div>
  )
}

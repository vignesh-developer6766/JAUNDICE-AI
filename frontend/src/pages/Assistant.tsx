import { useState, type FormEvent } from 'react'
import { Bot, Globe, ShieldAlert } from 'lucide-react'
import { Button, Card } from '../components/ui'

type Lang = 'en' | 'ta' | 'hi' | 'es'

interface KBEntry {
  id: string
  topic: string
  keywords: string[]
  answer: string
  source: string
}

const GREETINGS: Record<Lang, string> = {
  en: 'Ask a question about jaundice, bilirubin, liver function tests, newborn awareness, or how JAUVI HEALTH research outputs work.',
  ta: 'மஞ்சள் காமாலை, பிலிரூபின், கல்லீரல் செயல்பாட்டுப் பரிசோதனைகள் மற்றும் புதிதாகப் பிறந்த குழந்தைகளுக்கான விழிப்புணர்வு பற்றி கேள்வி கேட்கலாம். (ஆங்கிலத்தில் மேற்கோள் ஆதாரங்களுடன் பதில்கள் வழங்கப்படும்.)',
  hi: 'पीलिया, बिलीरुबिन, लिवर फंक्शन टेस्ट और नवजात शिशु जागरूकता के बारे में प्रश्न पूछें। (स्रोत संदर्भों के साथ उत्तर अंग्रेजी में दिखाए जाएंगे।)',
  es: 'Haga preguntas sobre ictericia, bilirrubina, pruebas hepáticas y concientización neonatal. (Las respuestas con referencias verificadas se muestran en inglés.)',
}

const KNOWLEDGE_BASE: KBEntry[] = [
  {
    id: 'jaundice',
    topic: 'What is jaundice?',
    keywords: ['jaundice', 'yellow', 'sclera', 'skin', 'what', 'symptoms', 'sign'],
    answer: 'Jaundice is a visible yellowing of the skin or whites of the eyes (sclera) caused by elevated bilirubin in the blood. It is a sign of an underlying process—such as liver inflammation, bile-duct obstruction, or red-blood-cell breakdown—not a single disease by itself.',
    source: 'WHO Liver & Hepatitis Fact Sheets; MedlinePlus (NIH) — Jaundice',
  },
  {
    id: 'bilirubin',
    topic: 'Direct vs. indirect bilirubin',
    keywords: ['direct', 'indirect', 'conjugated', 'unconjugated', 'bilirubin', 'difference', 'total'],
    answer: 'Indirect (unconjugated) bilirubin is produced as red blood cells break down and travels to the liver. Direct (conjugated) bilirubin has been processed by the liver so it can pass into bile. Total bilirubin is the sum of both. Comparing them helps clinicians investigate whether the cause is before, inside, or after the liver.',
    source: 'MedlinePlus (NIH) — Bilirubin Blood Test; StatPearls — Physiology, Bilirubin',
  },
  {
    id: 'lft',
    topic: 'Understanding liver function tests (LFTs)',
    keywords: ['lft', 'alt', 'ast', 'alp', 'ggt', 'albumin', 'inr', 'creatinine', 'lab', 'report', 'enzyme'],
    answer: 'ALT and AST are enzymes that rise when liver cells are irritated or injured. ALP and GGT relate more closely to bile flow. Albumin measures a key protein made by the liver, and INR assesses clotting function. Lab reports must always be interpreted alongside symptoms, history, and reference ranges.',
    source: 'CDC Viral Hepatitis Resources; MedlinePlus (NIH) — Liver Function Tests',
  },
  {
    id: 'newborn',
    topic: 'Newborn (neonatal) jaundice awareness',
    keywords: ['newborn', 'baby', 'infant', 'neonatal', 'hours', 'phototherapy', 'tsb', 'tcb', 'feeding'],
    answer: 'Many newborns develop mild jaundice in the first days of life, but severe elevations can be dangerous. Clinicians evaluate newborn jaundice using exact age in hours, gestational age, Total Serum Bilirubin (TSB) or transcutaneous bilirubin (TcB), and clinical risk factors. Seek prompt care if yellowing appears in the first 24 hours or with poor feeding, lethargy, or fever.',
    source: 'AAP 2022 Clinical Practice Guideline: Hyperbilirubinemia in the Newborn Infant',
  },
  {
    id: 'ai-shap',
    topic: 'How JAUVI HEALTH AI assessments and SHAP work',
    keywords: ['ai', 'model', 'shap', 'ilpd', 'score', 'probability', 'low', 'moderate', 'high', 'explain'],
    answer: 'The adult ILPD model is a binary liver-patient research classifier (not a mortality predictor or clinical diagnosis). SHAP contributions show which entered values pushed the model output up or down relative to the training baseline. Low, Moderate, and High groups are experimental probability tertiles—not clinically validated severity grades.',
    source: 'JAUVI HEALTH internal documentation (docs/ai_ml_architecture.md & docs/medical_safety.md)',
  },
  {
    id: 'urgent',
    topic: 'When to seek urgent medical care',
    keywords: ['urgent', 'emergency', 'red flag', 'fever', 'pain', 'vomit', 'blood', 'confusion', 'lethargy'],
    answer: 'Seek urgent professional medical evaluation for confusion, severe abdominal pain, vomiting blood, black stools, high fever, rapid worsening yellowing, or—in a newborn—poor feeding, high-pitched cry, lethargy, or fever.',
    source: 'MedlinePlus (NIH) & AAP 2022 Newborn Safety Guidance',
  },
]

const REFUSAL_PATTERN = /\b(prescribe|dosage|dose|medicine name|which tablet|cure at home|home remedy|herbal cure|diagnose me|do i have)\b/i

interface ChatTurn {
  role: 'user' | 'assistant'
  text: string
  source?: string
}

function retrieveAnswer(question: string): { text: string; source: string } {
  if (REFUSAL_PATTERN.test(question)) {
    return {
      text: 'I cannot independently diagnose conditions, prescribe medications or dosages, or recommend unverified home remedies. Please consult a qualified physician or pediatrician for individualized medical care.',
      source: 'JAUVI HEALTH Safety Policy (docs/medical_safety.md)',
    }
  }
  const tokens = question.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean)
  let best = KNOWLEDGE_BASE[0]
  let bestScore = -1
  for (const entry of KNOWLEDGE_BASE) {
    let score = 0
    for (const kw of entry.keywords) {
      if (tokens.some(t => kw.includes(t) || t.includes(kw))) score += 1
    }
    if (score > bestScore) {
      bestScore = score
      best = entry
    }
  }
  if (bestScore <= 0) {
    return {
      text: 'I can explain jaundice basics, direct vs. indirect bilirubin, liver function tests (ALT, AST, ALP, GGT, albumin, INR), newborn jaundice awareness, and how the ILPD research model & SHAP work. Please try rephrasing with one of those topics, or consult a healthcare professional.',
      source: 'JAUVI HEALTH Verified Educational Knowledge Base',
    }
  }
  return { text: best.answer, source: best.source }
}

export default function Assistant() {
  const [lang, setLang] = useState<Lang>('en')
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState<ChatTurn[]>([])

  function ask(text: string) {
    const trimmed = text.trim()
    if (!trimmed) return
    const reply = retrieveAnswer(trimmed)
    setMessages(prev => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: reply.text, source: reply.source },
    ])
    setQuestion('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    ask(question)
  }

  return (
    <div className="assistant-module">
      <div className="safety-callout">
        <ShieldAlert size={18} />
        <span>
          <strong>Educational assistant only:</strong> Retrieves verified reference summaries with citations (local knowledge-base RAG).
          Never diagnoses independently, prescribes medications, or recommends unverified home remedies.
        </span>
      </div>

      <Card>
        <div className="section-heading">
          <div>
            <h2><Bot size={18} /> JAUVI HEALTH Knowledge Assistant</h2>
            <p>{GREETINGS[lang]}</p>
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <Globe size={15} />
            <select aria-label="Assistant language" value={lang} onChange={e => setLang(e.target.value as Lang)}>
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="es">Español (Spanish)</option>
            </select>
          </label>
        </div>

        <div className="quick-links" style={{ margin: '12px 0' }}>
          {KNOWLEDGE_BASE.slice(0, 5).map(item => (
            <Button key={item.id} type="button" variant="secondary" onClick={() => ask(item.topic)}>
              {item.topic}
            </Button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, marginTop: 12 }}>
          <input
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="Ask about bilirubin, ALT/AST, newborn jaundice, or SHAP..."
            aria-label="Ask health education question"
            style={{ flex: 1, padding: '10px 12px', borderRadius: 8, border: '1px solid #cbd5e1' }}
          />
          <Button type="submit" disabled={!question.trim()}>Ask</Button>
        </form>
      </Card>

      {messages.length > 0 && (
        <Card style={{ marginTop: 18 }}>
          <h2>Conversation</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: m.role === 'user' ? '#eef7f8' : '#f8fafc',
                  borderLeft: m.role === 'assistant' ? '4px solid #087F8C' : '4px solid #142B45',
                }}
              >
                <strong>{m.role === 'user' ? 'You' : 'JAUVI Assistant'}:</strong> {m.text}
                {m.source && <div style={{ fontSize: 12, color: '#475569', marginTop: 6 }}><em>Source: {m.source}</em></div>}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

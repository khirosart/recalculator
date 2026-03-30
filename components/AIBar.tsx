'use client'
import { useState } from 'react'
import { Deal, Metrics, fmt$, fmtPct, fmtX } from '@/lib/calc'

interface AIBarProps {
  deal: Deal
  metrics: Metrics
  placeholder?: string
}

export default function AIBar({ deal, metrics: m, placeholder }: AIBarProps) {
  const [question, setQuestion] = useState('')
  const [thinking, setThinking] = useState(false)
  const [response, setResponse] = useState('')

  const buildContext = () => `
Property: ${deal.name} | ${deal.units} units | ${fmt$(deal.price)} purchase price
LTV: ${fmtPct(deal.ltv)} | Rate: ${fmtPct(deal.rate)} | Loan: ${fmt$(m.loan)} | ADS: ${fmt$(m.ads)}
Total equity required: ${fmt$(m.equity)}
GPR: ${fmt$(m.gpr)} | Vacancy: ${fmtPct(deal.vacancyPct)} | EGI: ${fmt$(m.egi)}
Total OpEx: ${fmt$(m.totalExp)} | NOI: ${fmt$(m.noi)} | Pre-Tax CF: ${fmt$(m.pretax)}
Cap Rate: ${fmtPct(m.capRate)} | CoC: ${fmtPct(m.coc)} | DSCR: ${fmtX(m.dscr)} | GRM: ${fmtX(m.grm)}
Break-even occupancy: ${fmtPct(m.beOcc)} | Expense ratio: ${fmtPct(m.expenseRatio)}
5-Yr IRR: ${fmtPct(m.irr)} | Equity Multiple: ${fmtX(m.moic)} | Exit Price: ${fmt$(m.salePrice)}
Yr1 CF: ${fmt$(m.proj[0].cf)} | Yr3 CF: ${fmt$(m.proj[2].cf)} | Yr5 CF: ${fmt$(m.proj[4].cf)}
`.trim()

  const ask = async () => {
    const q = question.trim()
    if (!q) return
    setThinking(true)
    setResponse('')
    setQuestion('')
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, dealContext: buildContext() }),
      })
      const data = await res.json()
      setResponse(data.response ?? data.error ?? 'Something went wrong.')
    } catch {
      setResponse('Could not reach AI. Check your API key in .env.local.')
    } finally {
      setThinking(false)
    }
  }

  return (
    <div style={{ background: 'var(--navy3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '14px 16px', marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--teal)', animation: 'pulse 2s infinite' }} />
        <span style={{ fontSize: 11, color: 'var(--teal2)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>AI Underwriter</span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          type="text"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && ask()}
          placeholder={placeholder ?? "Ask about this deal... e.g. 'Is this a good buy?' or 'What's my break-even rent?'"}
          style={{ flex: 1 }}
        />
        <button
          onClick={ask}
          disabled={thinking}
          style={{ padding: '6px 14px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer', letterSpacing: '0.05em', background: 'var(--gold)', border: '1px solid var(--gold)', color: 'var(--navy)', fontWeight: 500, opacity: thinking ? 0.6 : 1, whiteSpace: 'nowrap' }}
        >
          {thinking ? 'Thinking...' : 'Ask ↗'}
        </button>
      </div>
      {thinking && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, fontSize: 11, color: 'var(--teal2)' }}>
          <span>●</span><span>Analyzing deal</span>
        </div>
      )}
      {response && (
        <div className="fade-in" style={{ marginTop: 12, fontSize: 12, color: 'var(--text2)', lineHeight: 1.7, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
          {response}
        </div>
      )}
    </div>
  )
}

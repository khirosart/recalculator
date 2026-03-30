'use client'
import { Deal, Metrics, calcDeal, fmt$, fmtPct, fmtX, metricStatus } from '@/lib/calc'
import { Card } from './ui'
import AIBar from './AIBar'

interface ScenarioConfig {
  label: string
  desc: string
  overrides: Partial<Deal>
  accent: string
}

const SCENARIOS: ScenarioConfig[] = [
  { label: 'Bull Case', desc: '3% vac · 4% rent growth · 5.0% exit cap', overrides: { vacancyPct: 0.03, rentGrowth: 0.04, exitCap: 0.05 }, accent: '#4ade80' },
  { label: 'Base Case', desc: 'as underwritten', overrides: {}, accent: '#e8c96a' },
  { label: 'Bear Case', desc: '8% vac · 2% rent growth · 6.5% exit cap', overrides: { vacancyPct: 0.08, rentGrowth: 0.02, exitCap: 0.065 }, accent: '#f87171' },
]

const METRIC_ROWS: [string, (m: Metrics) => string, string][] = [
  ['Cap Rate', m => fmtPct(m.capRate), 'capRate'],
  ['Cash-on-Cash', m => fmtPct(m.coc), 'coc'],
  ['DSCR', m => fmtX(m.dscr), 'dscr'],
  ['NOI', m => fmt$(m.noi), ''],
  ['Pre-Tax CF', m => fmt$(m.pretax), ''],
  ['5-Yr IRR', m => fmtPct(m.irr), 'irr'],
  ['Equity Multiple', m => fmtX(m.moic), ''],
  ['Exit Price', m => fmt$(m.salePrice), ''],
  ['Equity on Exit', m => fmt$(m.equityExit), ''],
]

const VAC_RANGE = [0.03, 0.05, 0.07, 0.09, 0.11]
const CAP_RANGE = [0.045, 0.050, 0.055, 0.060, 0.065, 0.070]

interface ScenariosProps { deal: Deal; metrics: Metrics }

export default function Scenarios({ deal, metrics: m }: ScenariosProps) {
  const scenarioMetrics = SCENARIOS.map(s => ({
    ...s,
    metrics: calcDeal({ ...deal, ...s.overrides }),
  }))

  const irrColor = (irr: number) =>
    irr >= 0.15 ? '#4ade80' : irr >= 0.10 ? '#e8c96a' : irr >= 0.05 ? 'var(--text2)' : '#f87171'

  return (
    <div className="fade-in">
      <AIBar deal={deal} metrics={m} placeholder="e.g. 'What's my downside risk?' or 'What vacancy rate kills this deal?'" />

      {/* Scenario columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {scenarioMetrics.map((s, si) => (
          <div key={s.label} style={{ border: `1px solid ${si === 1 ? 'rgba(201,168,76,0.4)' : 'var(--border)'}`, borderRadius: 8, padding: 14, background: si === 1 ? 'rgba(201,168,76,0.04)' : 'var(--navy3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.accent }} />
              <span style={{ fontSize: 12, fontWeight: 500, color: s.accent }}>{s.label}</span>
            </div>
            {METRIC_ROWS.map(([label, fn, key]) => {
              const val = fn(s.metrics)
              const rawVal = key === 'capRate' ? s.metrics.capRate : key === 'coc' ? s.metrics.coc : key === 'dscr' ? s.metrics.dscr : key === 'irr' ? s.metrics.irr : null
              const status = key && rawVal !== null ? metricStatus(key, rawVal) : 'neutral'
              const textColor = status === 'good' ? '#4ade80' : status === 'bad' ? '#f87171' : status === 'warn' ? '#e8c96a' : 'var(--text2)'
              return (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', fontSize: 11, borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text3)' }}>{label}</span>
                  <span style={{ color: textColor, fontWeight: status !== 'neutral' ? 500 : 400 }}>{val}</span>
                </div>
              )
            })}
            <div style={{ marginTop: 8, fontSize: 10, color: 'var(--text3)', fontStyle: 'italic' }}>{s.desc}</div>
          </div>
        ))}
      </div>

      {/* IRR sensitivity table */}
      <Card>
        <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>
          IRR Sensitivity — Vacancy Rate vs. Exit Cap Rate
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Vacancy \ Exit Cap</th>
                {CAP_RANGE.map(c => <th key={c} style={{ textAlign: 'right' }}>{fmtPct(c, 1)}</th>)}
              </tr>
            </thead>
            <tbody>
              {VAC_RANGE.map(vac => (
                <tr key={vac}>
                  <td style={{ color: 'var(--text3)' }}>{fmtPct(vac, 0)} vac.</td>
                  {CAP_RANGE.map(exitCap => {
                    const c2 = calcDeal({ ...deal, vacancyPct: vac, exitCap })
                    return (
                      <td key={exitCap} style={{ textAlign: 'right', color: irrColor(c2.irr), fontWeight: 500 }}>
                        {fmtPct(c2.irr)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 10, fontSize: 10, color: 'var(--text3)', display: 'flex', gap: 16 }}>
          <span><span style={{ color: '#4ade80' }}>■</span> &gt;15% IRR</span>
          <span><span style={{ color: '#e8c96a' }}>■</span> 10–15%</span>
          <span><span style={{ color: 'var(--text2)' }}>■</span> 5–10%</span>
          <span><span style={{ color: '#f87171' }}>■</span> &lt;5%</span>
        </div>
      </Card>

      {/* DSCR sensitivity */}
      <Card style={{ marginTop: 16 }}>
        <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>
          DSCR Sensitivity — Interest Rate vs. Vacancy Rate
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Rate \ Vacancy</th>
                {VAC_RANGE.map(v => <th key={v} style={{ textAlign: 'right' }}>{fmtPct(v, 0)}</th>)}
              </tr>
            </thead>
            <tbody>
              {[0.055, 0.060, 0.065, 0.070, 0.075, 0.080].map(rate => (
                <tr key={rate}>
                  <td style={{ color: 'var(--text3)' }}>{fmtPct(rate, 1)}</td>
                  {VAC_RANGE.map(vac => {
                    const c2 = calcDeal({ ...deal, rate, vacancyPct: vac })
                    const dscrColor = c2.dscr >= 1.25 ? '#4ade80' : c2.dscr >= 1.1 ? '#e8c96a' : '#f87171'
                    return (
                      <td key={vac} style={{ textAlign: 'right', color: dscrColor, fontWeight: 500 }}>
                        {fmtX(c2.dscr)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 10, fontSize: 10, color: 'var(--text3)', display: 'flex', gap: 16 }}>
          <span><span style={{ color: '#4ade80' }}>■</span> DSCR ≥1.25</span>
          <span><span style={{ color: '#e8c96a' }}>■</span> 1.10–1.25</span>
          <span><span style={{ color: '#f87171' }}>■</span> &lt;1.10</span>
        </div>
      </Card>
    </div>
  )
}

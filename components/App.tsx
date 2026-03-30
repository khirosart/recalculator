'use client'
import { useMemo } from 'react'
import { useStore, useActiveDeal } from '@/lib/store'
import { calcDeal, fmt$, fmtPct } from '@/lib/calc'
import { exportPDF } from './exportPDF'
import Sidebar from './Sidebar'
import Analyzer from './Analyzer'
import RentRoll from './RentRoll'
import Projections from './Projections'
import Scenarios from './Scenarios'

const PAGE_TITLES = {
  analyzer: 'Deal Analyzer',
  rentroll: 'Rent Roll',
  projections: '5-Year Projections',
  scenarios: 'Scenario Analysis',
}

export default function App() {
  const { activePage } = useStore()
  const deal = useActiveDeal()
  const metrics = useMemo(() => calcDeal(deal), [deal])

  const handleExport = () => exportPDF(deal, metrics)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />

      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Topbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderBottom: '1px solid var(--border)', background: 'var(--navy2)', flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 300, color: 'var(--text)' }}>{deal.name}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{PAGE_TITLES[activePage]}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button
              onClick={handleExport}
              style={{ padding: '6px 14px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer', letterSpacing: '0.05em', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)', transition: 'all 0.15s' }}
            >
              Export PDF
            </button>
          </div>
        </div>

        {/* Tab nav */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--navy2)', flexShrink: 0, paddingLeft: 24 }}>
          {(Object.entries(PAGE_TITLES) as [typeof activePage, string][]).map(([key, label]) => (
            <button
              key={key}
              onClick={() => useStore.getState().setActivePage(key)}
              style={{
                padding: '10px 16px', fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase',
                cursor: 'pointer', background: 'none', border: 'none',
                borderBottom: `2px solid ${activePage === key ? 'var(--gold)' : 'transparent'}`,
                color: activePage === key ? 'var(--gold2)' : 'var(--text3)',
                marginBottom: -1, transition: 'all 0.15s',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {activePage === 'analyzer' && <Analyzer deal={deal} metrics={metrics} />}
          {activePage === 'rentroll' && <RentRoll deal={deal} metrics={metrics} />}
          {activePage === 'projections' && <Projections deal={deal} metrics={metrics} />}
          {activePage === 'scenarios' && <Scenarios deal={deal} metrics={metrics} />}
        </div>

        {/* Status bar */}
        <div style={{ padding: '7px 24px', background: 'var(--navy2)', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 20, fontSize: 10, color: 'var(--text3)', flexShrink: 0 }}>
          <span>
            <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#4ade80', marginRight: 5 }} />
            Live calculations
          </span>
          <span>{deal.units} units</span>
          <span>{fmt$(deal.price)}</span>
          <span>NOI: {fmt$(metrics.noi)}</span>
          <span>Cap: {fmtPct(metrics.capRate)}</span>
          <span>DSCR: {metrics.dscr.toFixed(2)}x</span>
          <span style={{ marginLeft: 'auto', color: 'var(--text3)' }}>
            Saved {new Date(deal.updatedAt).toLocaleTimeString()}
          </span>
        </div>
      </div>
    </div>
  )
}

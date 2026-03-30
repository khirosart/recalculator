'use client'
import { useStore, useActiveDeal } from '@/lib/store'
import { fmt$ } from '@/lib/calc'

const NAV = [
  { key: 'analyzer', icon: '◈', label: 'Analyzer' },
  { key: 'rentroll', icon: '≡', label: 'Rent Roll' },
  { key: 'projections', icon: '⟋', label: 'Projections' },
  { key: 'scenarios', icon: '⊞', label: 'Scenarios' },
] as const

export default function Sidebar() {
  const { deals, activeDealId, activePage, setActiveDeal, setActivePage, addDeal, deleteDeal, duplicateDeal } = useStore()
  const activeDeal = useActiveDeal()

  return (
    <div style={{ background: 'var(--navy2)', borderRight: '1px solid var(--border2)', display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--border)' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 300, color: 'var(--gold2)', letterSpacing: '0.02em' }}>Underwrite</h1>
        <p style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Multifamily Analysis</p>
      </div>

      {/* Nav */}
      <nav style={{ padding: '12px 0', flex: 1 }}>
        {NAV.map(item => (
          <div
            key={item.key}
            onClick={() => setActivePage(item.key)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '9px 16px',
              cursor: 'pointer', fontSize: 12, letterSpacing: '0.03em', transition: 'all 0.15s',
              color: activePage === item.key ? 'var(--gold2)' : 'var(--text2)',
              borderLeft: `2px solid ${activePage === item.key ? 'var(--gold)' : 'transparent'}`,
              background: activePage === item.key ? 'rgba(201,168,76,0.08)' : 'transparent',
            }}
          >
            <span style={{ fontSize: 14, width: 16, textAlign: 'center' }}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </nav>

      {/* Deal list */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', overflowY: 'auto', maxHeight: 280 }}>
        <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Saved Deals</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {deals.map(deal => (
            <div
              key={deal.id}
              style={{
                padding: '7px 8px', borderRadius: 4, cursor: 'pointer', fontSize: 11,
                border: `1px solid ${deal.id === activeDealId ? 'var(--gold)' : 'transparent'}`,
                color: deal.id === activeDealId ? 'var(--gold2)' : 'var(--text2)',
                background: deal.id === activeDealId ? 'rgba(201,168,76,0.08)' : 'transparent',
                transition: 'all 0.15s',
                position: 'relative',
              }}
              onClick={() => setActiveDeal(deal.id)}
            >
              <div style={{ fontWeight: 500, marginBottom: 1 }}>{deal.name}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)' }}>{deal.units} units · {fmt$(deal.price)}</div>

              {/* Context actions on hover — shown via group */}
              {deal.id === activeDealId && (
                <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                  <button
                    onClick={e => { e.stopPropagation(); duplicateDeal(deal.id) }}
                    style={{ background: 'none', border: '1px solid var(--border2)', borderRadius: 3, color: 'var(--text3)', cursor: 'pointer', fontSize: 10, padding: '2px 6px' }}
                  >Copy</button>
                  <button
                    onClick={e => { e.stopPropagation(); if (deals.length > 1) deleteDeal(deal.id) }}
                    style={{ background: 'none', border: '1px solid rgba(248,113,113,0.3)', borderRadius: 3, color: 'var(--red)', cursor: 'pointer', fontSize: 10, padding: '2px 6px', opacity: deals.length <= 1 ? 0.3 : 1 }}
                  >Del</button>
                </div>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={addDeal}
          style={{ marginTop: 8, width: '100%', background: 'none', border: '1px dashed var(--border2)', borderRadius: 4, padding: '7px 12px', color: 'var(--text3)', cursor: 'pointer', fontSize: 11, transition: 'all 0.15s' }}
        >
          + New Deal
        </button>
      </div>
    </div>
  )
}

'use client'
import { Deal, Metrics, UnitType, fmt$, fmtPct } from '@/lib/calc'
import { useStore } from '@/lib/store'
import { MetricCard, Card, FieldLabel, PrefixInput, Grid, Badge } from './ui'
import AIBar from './AIBar'

interface RentRollProps { deal: Deal; metrics: Metrics }

export default function RentRoll({ deal, metrics: m }: RentRollProps) {
  const { updateDeal } = useStore()
  const set = (patch: Partial<Deal>) => updateDeal(deal.id, patch)

  const totalMkt = deal.units_data.reduce((a, u) => a + u.mktRent * u.count * 12, 0)
  const totalCurr = deal.units_data.reduce((a, u) => a + u.currRent * u.count * 12, 0)
  const totalLTL = totalMkt - totalCurr
  const avgRent = totalCurr / deal.units / 12

  const updateUnit = (i: number, patch: Partial<UnitType>) => {
    const updated = deal.units_data.map((u, idx) => idx === i ? { ...u, ...patch } : u)
    // Recalc GPR from updated market rents
    const newGPR = updated.reduce((a, u) => a + u.mktRent * u.count * 12, 0)
    set({ units_data: updated, gpr: newGPR })
  }

  const addUnitType = () => {
    set({ units_data: [...deal.units_data, { type: 'Studio', count: 1, sf: 500, mktRent: 900, currRent: 900 }] })
  }

  const removeUnitType = (i: number) => {
    if (deal.units_data.length <= 1) return
    const updated = deal.units_data.filter((_, idx) => idx !== i)
    set({ units_data: updated, units: updated.reduce((a, u) => a + u.count, 0) })
  }

  return (
    <div className="fade-in">
      <AIBar deal={deal} metrics={m} placeholder="e.g. 'What units are most below market?' or 'How much rent upside is there?'" />

      <Grid cols={4} style={{ marginBottom: 20 }}>
        <MetricCard label="Gross Potential Rent" value={fmt$(totalMkt)} sub="annual market" />
        <MetricCard label="In-Place Rent Roll" value={fmt$(totalCurr)} sub="actual" />
        <MetricCard label="Loss to Lease" value={fmt$(totalLTL)} sub={`${fmtPct(totalLTL / totalMkt)} of GPR`} metricKey="coc" rawValue={totalLTL > 0 ? -1 : 1} />
        <MetricCard label="Avg Rent / Unit" value={fmt$(avgRent)} sub="per month" />
      </Grid>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)' }}>Unit Mix & Rent Roll</div>
          <span style={{ fontSize: 10, color: 'var(--text3)' }}>All fields editable</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Unit Type</th>
              <th style={{ textAlign: 'right' }}># Units</th>
              <th style={{ textAlign: 'right' }}>Avg SF</th>
              <th style={{ textAlign: 'right' }}>Mkt Rent</th>
              <th style={{ textAlign: 'right' }}>Curr Rent</th>
              <th style={{ textAlign: 'right' }}>vs Market</th>
              <th style={{ textAlign: 'right' }}>Ann Mkt Rent</th>
              <th style={{ textAlign: 'right' }}>Loss to Lease</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {deal.units_data.map((u, i) => {
              const annMkt = u.mktRent * u.count * 12
              const annCurr = u.currRent * u.count * 12
              const ltl = annMkt - annCurr
              const ltlPct = annMkt > 0 ? ltl / annMkt : 0
              return (
                <tr key={i}>
                  <td>
                    <input type="text" value={u.type} onChange={e => updateUnit(i, { type: e.target.value })} style={{ width: 100 }} />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <input type="number" value={u.count} onChange={e => updateUnit(i, { count: +e.target.value })} style={{ width: 60, textAlign: 'right' }} />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <input type="number" value={u.sf} onChange={e => updateUnit(i, { sf: +e.target.value })} style={{ width: 70, textAlign: 'right' }} />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <input type="number" value={u.mktRent} onChange={e => updateUnit(i, { mktRent: +e.target.value })} style={{ width: 80, textAlign: 'right' }} />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <input type="number" value={u.currRent} onChange={e => updateUnit(i, { currRent: +e.target.value })} style={{ width: 80, textAlign: 'right' }} />
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {ltlPct > 0.02
                      ? <Badge variant="red">-{fmtPct(ltlPct)}</Badge>
                      : <Badge variant="green">At market</Badge>}
                  </td>
                  <td style={{ textAlign: 'right', color: 'var(--text2)' }}>{fmt$(annMkt)}</td>
                  <td style={{ textAlign: 'right', color: ltl > 0 ? 'var(--red)' : 'var(--green)', fontWeight: 500 }}>
                    {ltl > 0 ? `-${fmt$(ltl)}` : fmt$(0)}
                  </td>
                  <td>
                    <button onClick={() => removeUnitType(i)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 14, padding: '0 4px' }}>×</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr style={{ borderTop: '1px solid var(--border2)' }}>
              <td style={{ fontWeight: 600, color: 'var(--text)' }}>TOTAL</td>
              <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--text)' }}>{deal.units_data.reduce((a, u) => a + u.count, 0)}</td>
              <td /><td /><td /><td />
              <td style={{ textAlign: 'right', fontWeight: 600, color: 'var(--text)' }}>{fmt$(totalMkt)}</td>
              <td style={{ textAlign: 'right', fontWeight: 600, color: totalLTL > 0 ? 'var(--red)' : 'var(--green)' }}>
                {totalLTL > 0 ? `-${fmt$(totalLTL)}` : fmt$(0)}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
        <button onClick={addUnitType} style={{ marginTop: 10, background: 'none', border: '1px dashed var(--border2)', borderRadius: 4, padding: '6px 12px', color: 'var(--text3)', cursor: 'pointer', fontSize: 11, width: '100%' }}>
          + Add unit type
        </button>
      </Card>

      <Card>
        <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>Expense Detail</div>
        <Grid cols={4} gap={10}>
          {([
            ['Real Estate Taxes', 'taxes'],
            ['Insurance', 'insurance'],
            ['Repairs & Maint.', 'repairs'],
            ['Landscaping / Snow', 'landscaping'],
            ['Utilities (Common)', 'utilities'],
            ['Trash & Pest', 'trash'],
            ['Admin & Marketing', 'admin'],
            ['Reserve / Unit / Yr', 'reservePerUnit'],
          ] as [string, keyof Deal][]).map(([label, key]) => (
            <div key={key}>
              <FieldLabel>{label}</FieldLabel>
              <PrefixInput prefix="$" value={deal[key] as number} onChange={e => set({ [key]: +e.target.value })} />
            </div>
          ))}
        </Grid>
      </Card>
    </div>
  )
}

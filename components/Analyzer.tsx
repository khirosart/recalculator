'use client'
import { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import { Deal, Metrics, fmt$, fmtPct, fmtX } from '@/lib/calc'
import { useStore } from '@/lib/store'
import { MetricCard, Card, FieldLabel, PrefixInput, Divider, Grid } from './ui'
import AIBar from './AIBar'

Chart.register(...registerables)

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: true, labels: { color: '#a09880', font: { family: 'DM Mono', size: 10 }, boxWidth: 10 } },
    tooltip: { backgroundColor: '#1a2535', borderColor: 'rgba(201,168,76,0.3)', borderWidth: 1, titleColor: '#e8e4dc', bodyColor: '#a09880', titleFont: { family: 'DM Mono', size: 11 }, bodyFont: { family: 'DM Mono', size: 10 } },
  },
  scales: {
    x: { ticks: { color: '#6b6355', font: { family: 'DM Mono', size: 10 } }, grid: { color: 'rgba(201,168,76,0.06)' } },
    y: { ticks: { color: '#6b6355', font: { family: 'DM Mono', size: 10 }, callback: (v: unknown) => typeof v === 'number' && Math.abs(v) > 999 ? '$' + (v / 1000).toFixed(0) + 'k' : v }, grid: { color: 'rgba(201,168,76,0.06)' } },
  },
}

function CashFlowChart({ metrics: m }: { metrics: Metrics }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<Chart | null>(null)

  useEffect(() => {
    if (!ref.current) return
    chartRef.current?.destroy()
    chartRef.current = new Chart(ref.current, {
      type: 'bar',
      data: {
        labels: ['Yr 1', 'Yr 2', 'Yr 3', 'Yr 4', 'Yr 5'],
        datasets: [
          { label: 'Cash Flow', data: m.proj.map(p => Math.round(p.cf)), backgroundColor: 'rgba(201,168,76,0.7)', borderColor: 'rgba(201,168,76,1)', borderWidth: 1 },
          { label: 'NOI', data: m.proj.map(p => Math.round(p.noi)), backgroundColor: 'rgba(45,212,191,0.3)', borderColor: 'rgba(45,212,191,0.8)', borderWidth: 1 },
        ],
      },
      options: chartDefaults as never,
    })
    return () => { chartRef.current?.destroy() }
  }, [m])

  return <canvas ref={ref} />
}

interface AnalyzerProps { deal: Deal; metrics: Metrics }

export default function Analyzer({ deal, metrics: m }: AnalyzerProps) {
  const { updateDeal } = useStore()
  const set = (patch: Partial<Deal>) => updateDeal(deal.id, patch)

  return (
    <div className="fade-in">
      <AIBar deal={deal} metrics={m} />

      <Grid cols={4} style={{ marginBottom: 20 }}>
        <MetricCard label="Cap Rate" value={fmtPct(m.capRate)} sub="going-in" metricKey="capRate" rawValue={m.capRate} />
        <MetricCard label="Cash-on-Cash" value={fmtPct(m.coc)} sub="year 1" metricKey="coc" rawValue={m.coc} />
        <MetricCard label="DSCR" value={fmtX(m.dscr)} sub={m.dscr >= 1.25 ? 'strong coverage' : m.dscr >= 1.1 ? 'adequate' : 'thin!'} metricKey="dscr" rawValue={m.dscr} />
        <MetricCard label="5-Yr IRR" value={fmtPct(m.irr)} sub={`${fmtX(m.moic)} equity multiple`} metricKey="irr" rawValue={m.irr} />
      </Grid>

      <Grid cols={2} style={{ marginBottom: 20 }}>
        <Card>
          <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>Property & Acquisition</div>
          <Grid cols={2} gap={10} style={{ marginBottom: 12 }}>
            <div>
              <FieldLabel>Property Name</FieldLabel>
              <input type="text" value={deal.name} onChange={e => set({ name: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Total Units</FieldLabel>
              <input type="number" value={deal.units} onChange={e => set({ units: +e.target.value })} />
            </div>
          </Grid>
          <Grid cols={2} gap={10} style={{ marginBottom: 12 }}>
            <div>
              <FieldLabel>Purchase Price</FieldLabel>
              <PrefixInput prefix="$" value={deal.price} onChange={e => set({ price: +e.target.value })} />
            </div>
            <div>
              <FieldLabel>Gross Potential Rent / Yr</FieldLabel>
              <PrefixInput prefix="$" value={deal.gpr} onChange={e => set({ gpr: +e.target.value })} />
            </div>
          </Grid>
          <Divider />
          <Grid cols={2} gap={10}>
            <div>
              <FieldLabel>Vacancy %</FieldLabel>
              <PrefixInput suffix="%" value={(deal.vacancyPct * 100).toFixed(1)} step={0.5} onChange={e => set({ vacancyPct: +e.target.value / 100 })} />
            </div>
            <div>
              <FieldLabel>Other Income / Yr</FieldLabel>
              <PrefixInput prefix="$" value={deal.otherIncome} onChange={e => set({ otherIncome: +e.target.value })} />
            </div>
          </Grid>
        </Card>

        <Card>
          <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>Financing</div>
          <Grid cols={2} gap={10} style={{ marginBottom: 12 }}>
            <div>
              <FieldLabel>LTV</FieldLabel>
              <PrefixInput suffix="%" value={(deal.ltv * 100).toFixed(0)} step={1} onChange={e => set({ ltv: +e.target.value / 100 })} />
            </div>
            <div>
              <FieldLabel>Interest Rate</FieldLabel>
              <PrefixInput suffix="%" value={(deal.rate * 100).toFixed(2)} step={0.25} onChange={e => set({ rate: +e.target.value / 100 })} />
            </div>
          </Grid>
          <Grid cols={2} gap={10} style={{ marginBottom: 14 }}>
            <div>
              <FieldLabel>Amortization (yrs)</FieldLabel>
              <input type="number" value={deal.amort} onChange={e => set({ amort: +e.target.value })} />
            </div>
            <div>
              <FieldLabel>Mgmt Fee %</FieldLabel>
              <PrefixInput suffix="%" value={(deal.mgmtPct * 100).toFixed(0)} step={1} onChange={e => set({ mgmtPct: +e.target.value / 100 })} />
            </div>
          </Grid>
          <div style={{ background: 'var(--navy3)', borderRadius: 6, padding: '10px 12px', fontSize: 11 }}>
            {[
              ['Loan Amount', fmt$(m.loan)],
              ['Monthly P&I', fmt$(m.monthlyPI)],
              ['Annual Debt Service', fmt$(m.ads)],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ color: 'var(--text3)' }}>{label}</span>
                <span>{value}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 6, marginTop: 4 }}>
              <span style={{ color: 'var(--text3)' }}>Total Equity Needed</span>
              <span style={{ color: 'var(--gold2)', fontWeight: 500 }}>{fmt$(m.equity)}</span>
            </div>
          </div>
        </Card>
      </Grid>

      <Grid cols={2}>
        <Card>
          <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>Income & Expense Summary</div>
          <table>
            <tbody>
              {[
                ['Gross Potential Rent', fmt$(m.gpr), 'var(--text)'],
                [`Vacancy (${fmtPct(deal.vacancyPct)})`, `(${fmt$(m.vacancy)})`, 'var(--red)'],
                ['Loss to Lease', m.ltl > 0 ? `(${fmt$(m.ltl)})` : fmt$(0), m.ltl > 0 ? 'var(--red)' : 'var(--text2)'],
                [`Other Income`, `+${fmt$(deal.otherIncome)}`, 'var(--green)'],
                ['__bold__Effective Gross Income', fmt$(m.egi), 'var(--text)'],
                ['Taxes + Insurance', fmt$(deal.taxes + deal.insurance), 'var(--text2)'],
                ['Property Management', fmt$(m.mgmt), 'var(--text2)'],
                ['Repairs & OpEx', fmt$(deal.repairs + deal.landscaping + deal.utilities + deal.trash + deal.admin), 'var(--text2)'],
                ['Reserves', fmt$(m.reserves), 'var(--text2)'],
                ['__bold__Total OpEx', fmt$(m.totalExp), 'var(--red)'],
                ['__bold____large__NOI', fmt$(m.noi), '#4ade80'],
                ['Annual Debt Service', `(${fmt$(m.ads)})`, 'var(--red)'],
                ['__bold____large__Pre-Tax Cash Flow', fmt$(m.pretax), m.pretax >= 0 ? '#4ade80' : 'var(--red)'],
              ].map(([label, value, color]) => {
                const bold = label.includes('__bold__')
                const large = label.includes('__large__')
                const cleanLabel = label.replace(/__bold__|__large__/g, '')
                return (
                  <tr key={cleanLabel}>
                    <td style={{ fontWeight: bold ? 600 : 400, fontSize: large ? 13 : 12, color: bold ? 'var(--text)' : 'var(--text2)', paddingLeft: (!bold && !cleanLabel.startsWith('G') && !cleanLabel.startsWith('E') && !cleanLabel.startsWith('O') && !cleanLabel.startsWith('A') && !cleanLabel.startsWith('N') && !cleanLabel.startsWith('P')) ? 16 : 10 }}>{cleanLabel}</td>
                    <td style={{ textAlign: 'right', fontWeight: bold ? 600 : 400, fontSize: large ? 13 : 12, color }}>{value}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>

        <Card>
          <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>5-Year Cash Flow</div>
          <div style={{ height: 200, marginBottom: 16 }}>
            <CashFlowChart metrics={m} />
          </div>
          <Grid cols={3} gap={8}>
            {[
              ['Rent Growth', 'rentGrowth', deal.rentGrowth],
              ['Exp Growth', 'expGrowth', deal.expGrowth],
              ['Exit Cap', 'exitCap', deal.exitCap],
            ].map(([label, key, val]) => (
              <div key={key as string}>
                <FieldLabel>{label as string}</FieldLabel>
                <PrefixInput suffix="%" value={((val as number) * 100).toFixed(val === deal.exitCap ? 2 : 1)} step={0.5} onChange={e => set({ [key as string]: +e.target.value / 100 })} />
              </div>
            ))}
          </Grid>
        </Card>
      </Grid>
    </div>
  )
}

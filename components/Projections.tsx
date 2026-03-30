'use client'
import { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import { Deal, Metrics, fmt$, fmtPct, fmtX } from '@/lib/calc'
import { MetricCard, Card, Grid } from './ui'
import AIBar from './AIBar'

Chart.register(...registerables)

const chartOpts = (yFmt: (v: unknown) => unknown) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#1a2535', borderColor: 'rgba(201,168,76,0.3)', borderWidth: 1, titleColor: '#e8e4dc', bodyColor: '#a09880', titleFont: { family: 'DM Mono', size: 11 }, bodyFont: { family: 'DM Mono', size: 10 } },
  },
  scales: {
    x: { ticks: { color: '#6b6355', font: { family: 'DM Mono', size: 10 } }, grid: { color: 'rgba(201,168,76,0.06)' } },
    y: { ticks: { color: '#6b6355', font: { family: 'DM Mono', size: 10 }, callback: yFmt }, grid: { color: 'rgba(201,168,76,0.06)' } },
  },
})

function LineChart({ data, color, label }: { data: number[]; color: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const chartRef = useRef<Chart | null>(null)
  useEffect(() => {
    if (!ref.current) return
    chartRef.current?.destroy()
    chartRef.current = new Chart(ref.current, {
      type: 'line',
      data: {
        labels: ['Yr 1', 'Yr 2', 'Yr 3', 'Yr 4', 'Yr 5'],
        datasets: [{ label, data, borderColor: color, backgroundColor: color.replace('1)', '0.1)'), fill: true, tension: 0.3, pointBackgroundColor: color }],
      },
      options: chartOpts((v: unknown) => typeof v === 'number' ? '$' + (v / 1000).toFixed(0) + 'k' : v) as never,
    })
    return () => { chartRef.current?.destroy() }
  }, [data, color, label])
  return <canvas ref={ref} />
}

interface ProjectionsProps { deal: Deal; metrics: Metrics }

export default function Projections({ deal, metrics: m }: ProjectionsProps) {
  const labels = ['Yr 1', 'Yr 2', 'Yr 3', 'Yr 4', 'Yr 5']

  const tableRows: [string, (yr: typeof m.proj[0]) => number, boolean][] = [
    ['Gross Potential Rent', p => p.gpr, false],
    ['Effective Gross Income', p => p.egi, false],
    ['Operating Expenses', p => p.egi - p.noi, false],
    ['Net Operating Income', p => p.noi, true],
    ['Annual Debt Service', p => p.ads, false],
    ['Pre-Tax Cash Flow', p => p.cf, true],
  ]

  return (
    <div className="fade-in">
      <Grid cols={4} style={{ marginBottom: 20 }}>
        <MetricCard label="5-Year IRR" value={fmtPct(m.irr)} metricKey="irr" rawValue={m.irr} />
        <MetricCard label="Equity Multiple" value={fmtX(m.moic)} />
        <MetricCard label="Est. Sale Price" value={fmt$(m.salePrice)} sub={`at ${fmtPct(deal.exitCap)} exit cap`} />
        <MetricCard label="Equity on Exit" value={fmt$(m.equityExit)} metricKey="coc" rawValue={m.equityExit > 0 ? 1 : -1} />
      </Grid>

      <Grid cols={2} style={{ marginBottom: 20 }}>
        <Card>
          <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>Cash Flow by Year</div>
          <div style={{ height: 200 }}>
            <LineChart data={m.proj.map(p => Math.round(p.cf))} color="rgba(201,168,76,1)" label="Pre-Tax CF" />
          </div>
        </Card>
        <Card>
          <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>NOI Growth</div>
          <div style={{ height: 200 }}>
            <LineChart data={m.proj.map(p => Math.round(p.noi))} color="rgba(45,212,191,1)" label="NOI" />
          </div>
        </Card>
      </Grid>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>5-Year Cash Flow Table</div>
        <table>
          <thead>
            <tr>
              <th>Line Item</th>
              {labels.map(l => <th key={l} style={{ textAlign: 'right' }}>{l}</th>)}
            </tr>
          </thead>
          <tbody>
            {tableRows.map(([label, fn, bold]) => (
              <tr key={label}>
                <td style={{ fontWeight: bold ? 600 : 400, color: bold ? 'var(--text)' : 'var(--text2)' }}>{label}</td>
                {m.proj.map(p => (
                  <td key={p.yr} style={{ textAlign: 'right', fontWeight: bold ? 600 : 400, color: bold ? 'var(--text)' : 'var(--text2)' }}>
                    {fmt$(fn(p))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card>
        <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12 }}>Exit & Returns Summary</div>
        <Grid cols={2} gap={16}>
          <table>
            <tbody>
              {[
                ['Year 5 NOI', fmt$(m.proj[4].noi)],
                [`Exit Cap Rate`, fmtPct(deal.exitCap)],
                ['Gross Sale Price', fmt$(m.salePrice)],
                [`Selling Costs (${fmtPct(deal.sellCosts)})`, fmt$(m.salePrice * deal.sellCosts)],
                ['Net Sale Proceeds', fmt$(m.netSale)],
                ['Est. Loan Balance', fmt$(m.loanBalance)],
                ['Equity on Exit', fmt$(m.equityExit)],
              ].map(([label, value]) => (
                <tr key={label}>
                  <td style={{ color: 'var(--text3)' }}>{label}</td>
                  <td style={{ textAlign: 'right', fontWeight: label.includes('Exit') || label.includes('Net') ? 600 : 400, color: label.includes('Exit') || label.includes('Net') ? 'var(--green)' : 'var(--text2)' }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table>
            <tbody>
              {[
                ['Total Equity Invested', fmt$(m.equity)],
                ['Total Cash Flow (5-Yr)', fmt$(m.proj.reduce((a, p) => a + p.cf, 0))],
                ['Equity on Exit', fmt$(m.equityExit)],
                ['Total Profit', fmt$(m.proj.reduce((a, p) => a + p.cf, 0) + m.equityExit)],
                ['', ''],
                ['5-Year IRR', fmtPct(m.irr)],
                ['Equity Multiple (MOIC)', fmtX(m.moic)],
                ['Avg Annual CoC', fmtPct(m.proj.reduce((a, p) => a + p.cf, 0) / 5 / m.equity)],
              ].map(([label, value], i) => (
                <tr key={i}>
                  <td style={{ color: label.includes('IRR') || label.includes('MOIC') ? 'var(--text)' : 'var(--text3)', fontWeight: label.includes('IRR') || label.includes('MOIC') ? 600 : 400 }}>{label}</td>
                  <td style={{ textAlign: 'right', fontWeight: label.includes('IRR') || label.includes('MOIC') ? 600 : 400, color: label.includes('IRR') || label.includes('MOIC') ? 'var(--gold2)' : 'var(--text2)' }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Grid>
      </Card>

      <div style={{ marginTop: 16 }}>
        <AIBar deal={deal} metrics={m} placeholder="e.g. 'What drives the IRR here?' or 'How sensitive is this to the exit cap?'" />
      </div>
    </div>
  )
}

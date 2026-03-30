'use client'
import { Deal, Metrics, fmt$, fmtPct, fmtX } from '@/lib/calc'

export function exportPDF(deal: Deal, m: Metrics) {
  const win = window.open('', '_blank')
  if (!win) return

  const tableRow = (label: string, value: string, bold = false) =>
    `<tr><td style="padding:5px 8px;border-bottom:1px solid #e8edf2;${bold ? 'font-weight:600;' : ''}color:${bold ? '#1a2535' : '#4a5568'}">${label}</td><td style="padding:5px 8px;border-bottom:1px solid #e8edf2;text-align:right;${bold ? 'font-weight:600;' : ''}">${value}</td></tr>`

  win.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>${deal.name} — Deal Summary</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Arial', sans-serif; font-size: 12px; color: #1a2535; padding: 40px; max-width: 900px; margin: 0 auto; }
    h1 { font-size: 22px; color: #1F3864; margin-bottom: 4px; }
    .sub { color: #718096; font-size: 12px; margin-bottom: 28px; }
    h2 { font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: #2E5496; margin: 24px 0 8px; border-bottom: 2px solid #BDD7EE; padding-bottom: 4px; }
    .metrics { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-bottom: 24px; }
    .metric { background: #f0f5ff; border: 1px solid #BDD7EE; border-radius: 6px; padding: 12px 14px; }
    .metric-label { font-size: 10px; color: #718096; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 4px; }
    .metric-value { font-size: 20px; font-weight: 700; color: #1F3864; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; padding: 6px 8px; background: #1F3864; color: white; font-size: 10px; letter-spacing: 0.08em; font-weight: 400; }
    th.right { text-align: right; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 10px; color: #a0aec0; }
    @media print { body { padding: 20px; } @page { margin: 1cm; } }
  </style>
</head>
<body>
  <h1>${deal.name}</h1>
  <p class="sub">${deal.address || ''} &nbsp;·&nbsp; ${deal.units} units &nbsp;·&nbsp; ${fmt$(deal.price)} purchase price &nbsp;·&nbsp; Generated ${new Date().toLocaleDateString()}</p>

  <div class="metrics">
    <div class="metric"><div class="metric-label">Cap Rate</div><div class="metric-value">${fmtPct(m.capRate)}</div></div>
    <div class="metric"><div class="metric-label">Cash-on-Cash</div><div class="metric-value">${fmtPct(m.coc)}</div></div>
    <div class="metric"><div class="metric-label">DSCR</div><div class="metric-value">${fmtX(m.dscr)}</div></div>
    <div class="metric"><div class="metric-label">5-Yr IRR</div><div class="metric-value">${fmtPct(m.irr)}</div></div>
  </div>

  <div class="grid2">
    <div>
      <h2>Income & Expense Summary</h2>
      <table>
        ${tableRow('Gross Potential Rent', fmt$(m.gpr), true)}
        ${tableRow(`Vacancy (${fmtPct(deal.vacancyPct)})`, `(${fmt$(m.vacancy)})`)}
        ${tableRow('Loss to Lease', m.ltl > 0 ? `(${fmt$(m.ltl)})` : fmt$(0))}
        ${tableRow('Other Income', `+${fmt$(deal.otherIncome)}`)}
        ${tableRow('Effective Gross Income', fmt$(m.egi), true)}
        ${tableRow('Taxes + Insurance', fmt$(deal.taxes + deal.insurance))}
        ${tableRow('Property Management', fmt$(m.mgmt))}
        ${tableRow('Repairs & OpEx', fmt$(deal.repairs + deal.landscaping + deal.utilities + deal.trash + deal.admin))}
        ${tableRow('Reserves', fmt$(m.reserves))}
        ${tableRow('Total OpEx', fmt$(m.totalExp), true)}
        ${tableRow('NOI', fmt$(m.noi), true)}
        ${tableRow('Annual Debt Service', `(${fmt$(m.ads)})`)}
        ${tableRow('Pre-Tax Cash Flow', fmt$(m.pretax), true)}
      </table>
    </div>
    <div>
      <h2>Financing</h2>
      <table>
        ${tableRow('Purchase Price', fmt$(deal.price))}
        ${tableRow('LTV', fmtPct(deal.ltv))}
        ${tableRow('Loan Amount', fmt$(m.loan))}
        ${tableRow('Interest Rate', fmtPct(deal.rate))}
        ${tableRow('Amortization', `${deal.amort} years`)}
        ${tableRow('Monthly P&I', fmt$(m.monthlyPI))}
        ${tableRow('Annual Debt Service', fmt$(m.ads), true)}
        ${tableRow('Total Equity Required', fmt$(m.equity), true)}
      </table>

      <h2 style="margin-top:20px">Unit Mix</h2>
      <table>
        <thead><tr><th>Type</th><th class="right">Units</th><th class="right">Mkt Rent</th><th class="right">Curr Rent</th></tr></thead>
        <tbody>
          ${deal.units_data.map(u => `<tr>
            <td style="padding:5px 8px;border-bottom:1px solid #e8edf2">${u.type}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #e8edf2;text-align:right">${u.count}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #e8edf2;text-align:right">${fmt$(u.mktRent)}</td>
            <td style="padding:5px 8px;border-bottom:1px solid #e8edf2;text-align:right">${fmt$(u.currRent)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>

  <h2>5-Year Cash Flow Projection</h2>
  <table>
    <thead><tr><th>Line Item</th>${m.proj.map(p => `<th class="right">Year ${p.yr}</th>`).join('')}</tr></thead>
    <tbody>
      ${[['GPR', (p: typeof m.proj[0]) => p.gpr],['EGI', p => p.egi],['NOI', p => p.noi],['Cash Flow', p => p.cf]].map(([label, fn]) =>
        `<tr><td style="padding:5px 8px;border-bottom:1px solid #e8edf2;font-weight:${label==='NOI'||label==='Cash Flow'?600:400}">${label}</td>${m.proj.map(p => `<td style="padding:5px 8px;border-bottom:1px solid #e8edf2;text-align:right;font-weight:${label==='NOI'||label==='Cash Flow'?600:400}">${fmt$((fn as (p: typeof m.proj[0]) => number)(p))}</td>`).join('')}</tr>`
      ).join('')}
    </tbody>
  </table>

  <h2>Exit Analysis & Returns</h2>
  <table>
    <tbody>
      ${tableRow(`Estimated Sale Price (${fmtPct(deal.exitCap)} cap)`, fmt$(m.salePrice))}
      ${tableRow('Net Sale Proceeds', fmt$(m.netSale))}
      ${tableRow('Estimated Loan Balance', fmt$(m.loanBalance))}
      ${tableRow('Equity on Exit', fmt$(m.equityExit), true)}
      ${tableRow('5-Year IRR', fmtPct(m.irr), true)}
      ${tableRow('Equity Multiple (MOIC)', fmtX(m.moic), true)}
    </tbody>
  </table>

  <div class="footer">Generated by Underwrite · ${new Date().toLocaleString()}</div>
  <script>window.onload = () => window.print()<\/script>
</body>
</html>`)
  win.document.close()
}

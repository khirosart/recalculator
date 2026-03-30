// lib/calc.ts — all financial logic, types, and helpers

export interface UnitType {
  type: string
  count: number
  sf: number
  mktRent: number
  currRent: number
}

export interface Deal {
  id: string
  name: string
  address?: string
  units: number
  price: number
  ltv: number
  rate: number
  amort: number
  gpr: number
  vacancyPct: number
  otherIncome: number
  taxes: number
  insurance: number
  mgmtPct: number
  repairs: number
  landscaping: number
  utilities: number
  trash: number
  admin: number
  reservePerUnit: number
  rentGrowth: number
  expGrowth: number
  exitCap: number
  sellCosts: number
  units_data: UnitType[]
  createdAt: string
  updatedAt: string
}

export interface YearProjection {
  yr: number
  gpr: number
  egi: number
  noi: number
  cf: number
  ads: number
}

export interface Metrics {
  loan: number
  monthlyPI: number
  ads: number
  equity: number
  gpr: number
  vacancy: number
  ltl: number
  egi: number
  mgmt: number
  reserves: number
  totalExp: number
  noi: number
  pretax: number
  coc: number
  capRate: number
  dscr: number
  grm: number
  beOcc: number
  proj: YearProjection[]
  salePrice: number
  netSale: number
  loanBalance: number
  equityExit: number
  irr: number
  moic: number
  expenseRatio: number
}

function calcIRR(cfs: number[]): number {
  let rate = 0.1
  for (let i = 0; i < 200; i++) {
    let npv = 0, dnpv = 0
    cfs.forEach((cf, t) => {
      const disc = Math.pow(1 + rate, t)
      npv += cf / disc
      dnpv += (-t * cf) / (disc * (1 + rate))
    })
    if (Math.abs(dnpv) < 1e-10) break
    const next = rate - npv / dnpv
    if (Math.abs(next - rate) < 1e-8) return next
    rate = Math.max(-0.99, Math.min(next, 10))
  }
  return rate
}

export function calcDeal(d: Deal): Metrics {
  const loan = d.price * d.ltv
  const r = d.rate / 12
  const n = d.amort * 12
  const monthlyPI = r === 0 ? loan / n : loan * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
  const ads = monthlyPI * 12
  // Equity = down payment + 2% closing costs + $120k rehab/capex budget
  const equity = d.price * (1 - d.ltv) + d.price * 0.02 + 120000

  const gpr = d.gpr
  const vacancy = gpr * d.vacancyPct
  const inPlaceRent = d.units_data.reduce((a, u) => a + u.currRent * u.count * 12, 0)
  const ltl = Math.max(0, gpr - inPlaceRent)
  const egi = gpr - vacancy - ltl + d.otherIncome

  const mgmt = egi * d.mgmtPct
  const reserves = d.reservePerUnit * d.units
  const totalExp = d.taxes + d.insurance + mgmt + d.repairs +
    d.landscaping + d.utilities + d.trash + d.admin + reserves

  const noi = egi - totalExp
  const pretax = noi - ads
  const coc = equity > 0 ? pretax / equity : 0
  const capRate = d.price > 0 ? noi / d.price : 0
  const dscr = ads > 0 ? noi / ads : 0
  const grm = gpr > 0 ? d.price / gpr : 0
  const beOcc = gpr > 0 ? (ads + totalExp) / gpr : 0
  const expenseRatio = egi > 0 ? totalExp / egi : 0

  // 5-year projection
  const proj: YearProjection[] = []
  let projGPR = gpr
  let projExp = totalExp
  for (let yr = 1; yr <= 5; yr++) {
    if (yr > 1) {
      projGPR *= (1 + d.rentGrowth)
      projExp *= (1 + d.expGrowth)
    }
    const projVac = projGPR * d.vacancyPct
    const projOth = d.otherIncome * Math.pow(1 + d.rentGrowth, yr - 1)
    const projEGI = projGPR - projVac + projOth
    const projNOI = projEGI - projExp
    const projCF = projNOI - ads
    proj.push({ yr, gpr: projGPR, egi: projEGI, noi: projNOI, cf: projCF, ads })
  }

  // Exit analysis
  const yr5NOI = proj[4].noi
  const salePrice = d.exitCap > 0 ? yr5NOI / d.exitCap : 0
  const netSale = salePrice * (1 - d.sellCosts)
  // Approximate remaining loan balance after 5 years of amortization
  const loanBalance = r > 0
    ? loan * (Math.pow(1 + r, n) - Math.pow(1 + r, 60)) / (Math.pow(1 + r, n) - 1)
    : loan - (monthlyPI * 60)

  const equityExit = netSale - loanBalance

  // IRR cash flows: [-equity, CF1, CF2, CF3, CF4, CF5+equityExit]
  const irr = calcIRR([-equity, ...proj.slice(0, 4).map(p => p.cf), proj[4].cf + equityExit])
  const totalCF = proj.reduce((a, p) => a + p.cf, 0)
  const moic = equity > 0 ? (totalCF + equityExit + equity) / equity : 0

  return {
    loan, monthlyPI, ads, equity, gpr, vacancy, ltl, egi,
    mgmt, reserves, totalExp, noi, pretax, coc, capRate,
    dscr, grm, beOcc, proj, salePrice, netSale, loanBalance,
    equityExit, irr, moic, expenseRatio,
  }
}

// Formatting helpers
export const fmt$ = (n: number) => {
  if (!isFinite(n)) return '$—'
  const abs = Math.abs(n)
  const formatted = abs.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  return n < 0 ? `(${formatted})` : formatted
}
export const fmtPct = (n: number, decimals = 2) =>
  isFinite(n) ? `${(n * 100).toFixed(decimals)}%` : '—%'
export const fmtX = (n: number) => isFinite(n) ? `${n.toFixed(2)}x` : '—x'
export const fmtK = (n: number) => {
  if (!isFinite(n)) return '$—'
  if (Math.abs(n) >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (Math.abs(n) >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return fmt$(n)
}

export const metricStatus = (label: string, val: number): 'good' | 'warn' | 'bad' | 'neutral' => {
  if (!isFinite(val)) return 'neutral'
  if (label === 'capRate') return val >= 0.06 ? 'good' : val >= 0.05 ? 'warn' : 'bad'
  if (label === 'dscr') return val >= 1.25 ? 'good' : val >= 1.1 ? 'warn' : 'bad'
  if (label === 'coc') return val >= 0.08 ? 'good' : val >= 0.05 ? 'warn' : 'bad'
  if (label === 'irr') return val >= 0.15 ? 'good' : val >= 0.10 ? 'warn' : 'bad'
  return 'neutral'
}

// Default deal template
export const defaultDeal = (): Deal => ({
  id: crypto.randomUUID(),
  name: 'New Deal',
  address: '',
  units: 24,
  price: 6_500_000,
  ltv: 0.70,
  rate: 0.065,
  amort: 30,
  gpr: 339_600,
  vacancyPct: 0.05,
  otherIncome: 18_000,
  taxes: 42_000,
  insurance: 18_000,
  mgmtPct: 0.08,
  repairs: 12_000,
  landscaping: 4_800,
  utilities: 7_200,
  trash: 3_600,
  admin: 2_400,
  reservePerUnit: 400,
  rentGrowth: 0.03,
  expGrowth: 0.025,
  exitCap: 0.055,
  sellCosts: 0.03,
  units_data: [
    { type: '1BR/1BA', count: 6, sf: 650, mktRent: 1050, currRent: 1015 },
    { type: '2BR/1BA', count: 4, sf: 850, mktRent: 1350, currRent: 1313 },
    { type: '2BR/2BA', count: 6, sf: 950, mktRent: 1500, currRent: 1472 },
    { type: '3BR/2BA', count: 8, sf: 1150, mktRent: 1850, currRent: 1815 },
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
})

export const sampleDeals: Deal[] = [
  {
    ...defaultDeal(),
    id: 'sample-1',
    name: 'Maple Court Apartments',
    address: '1200 Maple St, Columbus, OH 43215',
  },
  {
    ...defaultDeal(),
    id: 'sample-2',
    name: 'Riverside Flats',
    address: '340 River Rd, Lancaster, OH 43130',
    units: 12,
    price: 2_800_000,
    ltv: 0.72,
    rate: 0.068,
    gpr: 158_400,
    vacancyPct: 0.06,
    otherIncome: 7_200,
    taxes: 18_000,
    insurance: 8_400,
    mgmtPct: 0.09,
    repairs: 6_000,
    landscaping: 2_400,
    utilities: 3_600,
    trash: 1_800,
    admin: 1_200,
    exitCap: 0.058,
    units_data: [
      { type: '1BR/1BA', count: 4, sf: 650, mktRent: 1150, currRent: 1100 },
      { type: '2BR/2BA', count: 8, sf: 950, mktRent: 1600, currRent: 1550 },
    ],
  },
]

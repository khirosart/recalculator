# Underwrite — Multifamily Investment Analyzer

AI-powered apartment complex underwriting tool. Built with Next.js 14, TypeScript, Chart.js, and the Anthropic SDK.

## Features

- **Deal Analyzer** — full acquisition, financing, and income/expense inputs with live metrics
- **Rent Roll** — editable unit mix with loss-to-lease tracking
- **5-Year Projections** — cash flow, NOI growth charts, exit analysis, IRR
- **Scenario Analysis** — bear/base/bull comparison + IRR and DSCR sensitivity tables
- **AI Underwriter** — ask Claude anything about any deal
- **PDF Export** — print-ready deal summary
- **LocalStorage persistence** — deals saved automatically in the browser

---

## Deploy to Vercel in 5 minutes

### 1. Get an Anthropic API key
Go to [console.anthropic.com](https://console.anthropic.com) → API Keys → Create key.

### 2. Push to GitHub
```bash
cd underwrite
git init
git add .
git commit -m "Initial commit"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/underwrite.git
git push -u origin main
```

### 3. Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New → Project**
3. Import your GitHub repo
4. Under **Environment Variables**, add:
   ```
   ANTHROPIC_API_KEY = sk-ant-...your key...
   ```
5. Click **Deploy**

That's it. Vercel auto-detects Next.js and handles everything else.

---

## Local Development

```bash
npm install
cp .env.local.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
underwrite/
├── app/
│   ├── api/analyze/route.ts   # Claude AI endpoint
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── App.tsx                # Root shell
│   ├── Sidebar.tsx
│   ├── AIBar.tsx              # AI question input
│   ├── Analyzer.tsx           # Main deal tab
│   ├── RentRoll.tsx
│   ├── Projections.tsx
│   ├── Scenarios.tsx
│   ├── exportPDF.ts
│   └── ui.tsx                 # Shared primitives
├── lib/
│   ├── calc.ts                # All financial logic + types
│   └── store.ts               # Zustand state (persisted)
└── .env.local.example
```

## Customizing

- **Add new metrics**: edit `lib/calc.ts` → `calcDeal()` function
- **Change assumptions**: edit `lib/calc.ts` → `defaultDeal()`
- **Restyle**: all design tokens are CSS variables in `app/globals.css`
- **AI behavior**: edit the system prompt in `app/api/analyze/route.ts`

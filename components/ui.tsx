'use client'
import { ReactNode } from 'react'
import { metricStatus } from '@/lib/calc'

// ── MetricCard ──────────────────────────────────────────────────────────────
interface MetricCardProps {
  label: string
  value: string
  sub?: string
  metricKey?: string
  rawValue?: number
}
export function MetricCard({ label, value, sub, metricKey, rawValue }: MetricCardProps) {
  const status = metricKey && rawValue !== undefined ? metricStatus(metricKey, rawValue) : 'neutral'
  const valueColor = status === 'good' ? '#4ade80' : status === 'warn' ? '#e8c96a' : status === 'bad' ? '#f87171' : 'var(--text)'
  return (
    <div style={{ background: 'var(--navy3)', border: '1px solid var(--border)', borderRadius: 6, padding: '14px 16px' }}>
      <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500, fontFamily: 'var(--font-display)', color: valueColor }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────
export function Card({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, padding: 16, backdropFilter: 'blur(4px)', ...style }}>
      {children}
    </div>
  )
}

// ── SectionTitle ─────────────────────────────────────────────────────────
export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 12, paddingBottom: 6, borderBottom: '1px solid var(--border)' }}>
      {children}
    </div>
  )
}

// ── FieldLabel ──────────────────────────────────────────────────────────
export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <div style={{ fontSize: 10, color: 'var(--text3)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 5 }}>
      {children}
    </div>
  )
}

// ── PrefixInput ─────────────────────────────────────────────────────────
export function PrefixInput({ prefix, suffix, ...props }: { prefix?: string; suffix?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div style={{ position: 'relative' }}>
      {prefix && <span style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontSize: 12, pointerEvents: 'none', zIndex: 1 }}>{prefix}</span>}
      <input type="number" {...props} style={{ paddingLeft: prefix ? 20 : 10, paddingRight: suffix ? 28 : 10, ...props.style }} />
      {suffix && <span style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', fontSize: 12, pointerEvents: 'none' }}>{suffix}</span>}
    </div>
  )
}

// ── Btn ──────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'default', style }: { children: ReactNode; onClick?: () => void; variant?: 'default' | 'primary' | 'danger'; style?: React.CSSProperties }) {
  const base: React.CSSProperties = { padding: '6px 14px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer', letterSpacing: '0.05em', transition: 'all 0.15s', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)' }
  const variants: Record<string, React.CSSProperties> = {
    primary: { background: 'var(--gold)', borderColor: 'var(--gold)', color: 'var(--navy)', fontWeight: 500 },
    danger: { borderColor: 'rgba(248,113,113,0.4)', color: 'var(--red)' },
  }
  return <button onClick={onClick} style={{ ...base, ...(variants[variant] || {}), ...style }}>{children}</button>
}

// ── Badge ────────────────────────────────────────────────────────────────
export function Badge({ children, variant }: { children: ReactNode; variant: 'green' | 'red' | 'gold' }) {
  const colors = {
    green: { background: 'rgba(74,222,128,0.15)', color: 'var(--green)' },
    red: { background: 'rgba(248,113,113,0.15)', color: 'var(--red)' },
    gold: { background: 'rgba(201,168,76,0.15)', color: 'var(--gold2)' },
  }
  return (
    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 3, fontSize: 10, letterSpacing: '0.05em', ...colors[variant] }}>
      {children}
    </span>
  )
}

// ── Grid ─────────────────────────────────────────────────────────────────
export function Grid({ cols, gap = 16, children, style }: { cols: number; gap?: number; children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap, ...style }}>
      {children}
    </div>
  )
}

// ── Divider ──────────────────────────────────────────────────────────────
export function Divider() {
  return <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '16px 0' }} />
}

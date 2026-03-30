import type { Metadata } from 'next'
import { DM_Mono, Fraunces } from 'next/font/google'
import './globals.css'

const dmMono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })
const fraunces = Fraunces({ subsets: ['latin'], weight: ['300', '400', '600'], variable: '--font-display' })

export const metadata: Metadata = {
  title: 'Underwrite — Multifamily Analysis',
  description: 'AI-powered apartment complex investment analyzer',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmMono.variable} ${fraunces.variable}`}>
      <body>{children}</body>
    </html>
  )
}

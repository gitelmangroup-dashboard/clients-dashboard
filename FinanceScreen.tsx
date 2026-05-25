'use client'
// src/app/components/ui/index.tsx
// Small shared UI primitives used across dashboard screens.

import React from 'react'

// ── currency formatter ────────────────────────────────────────────────────────
export function formatRub(n: number, short = false): string {
  if (short) {
    if (n >= 1_000_000) return `₽${(n / 1_000_000).toFixed(1)}М`
    if (n >= 1_000)     return `₽${(n / 1_000).toFixed(0)}К`
    return `₽${Math.round(n)}`
  }
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(n)
}

export function pct(v: number, total: number): string {
  if (!total) return '0%'
  return `${Math.round((v / total) * 100)}%`
}

// ── colour helpers ────────────────────────────────────────────────────────────
export type TrafficLight = 'green' | 'yellow' | 'red'

export function trafficLight(ratio: number): TrafficLight {
  if (ratio >= 0.9) return 'green'
  if (ratio >= 0.7) return 'yellow'
  return 'red'
}

// ── KpiCard ───────────────────────────────────────────────────────────────────
interface KpiCardProps {
  label:     string
  value:     string
  plan?:     string
  pctText?:  string
  light:     TrafficLight
  delta?:    string
}

const lightTop: Record<TrafficLight, string> = {
  green:  'before:bg-[#639922]',
  yellow: 'before:bg-[#BA7517]',
  red:    'before:bg-[#E24B4A]',
}
const pctColor: Record<TrafficLight, string> = {
  green:  'text-[#97c459]',
  yellow: 'text-[#FAC775]',
  red:    'text-[#f09595]',
}
const fillColor: Record<TrafficLight, string> = {
  green:  'bg-[#639922]',
  yellow: 'bg-[#BA7517]',
  red:    'bg-[#E24B4A]',
}

export function KpiCard({ label, value, plan, pctText, light, delta }: KpiCardProps) {
  const ratio = pctText ? parseFloat(pctText) / 100 : 0
  return (
    <div className={`relative bg-bg-card border border-brand-sand/20 rounded-xl p-4 overflow-hidden
      before:absolute before:top-0 before:left-0 before:right-0 before:h-[3px] ${lightTop[light]}`}>
      <div className="text-[11px] uppercase tracking-widest text-brand-sand/60 mb-1">{label}</div>
      <div className="text-[26px] font-medium text-brand-light leading-tight">{value}</div>
      <div className="flex items-center gap-3 mt-2">
        {plan    && <span className="text-xs text-brand-sand/50">план {plan}</span>}
        {pctText && <span className={`text-sm font-medium ${pctColor[light]}`}>{pctText}</span>}
        {delta   && (
          <span className={`text-[11px] px-2 py-0.5 rounded font-medium ${
            light === 'red' ? 'bg-[#E24B4A]/20 text-[#f09595]'
          : light === 'yellow' ? 'bg-[#BA7517]/20 text-[#FAC775]'
          : 'bg-[#639922]/20 text-[#97c459]'}`}>{delta}</span>
        )}
      </div>
      {pctText && (
        <div className="h-1 bg-white/10 rounded-full mt-3">
          <div className={`h-1 rounded-full transition-all ${fillColor[light]}`}
               style={{ width: `${Math.min(100, ratio * 100)}%` }} />
        </div>
      )}
    </div>
  )
}

// ── StatusBadge ───────────────────────────────────────────────────────────────
const statusStyles = {
  paid:     'bg-[#3B6D11]/30 text-[#97c459]',
  expected: 'bg-[#BA7517]/25 text-[#FAC775]',
  overdue:  'bg-[#E24B4A]/25 text-[#f09595]',
}
const statusLabels = { paid: 'Оплачено', expected: 'Ожидается', overdue: 'Просрочено' }

export function StatusBadge({ status }: { status: 'paid' | 'expected' | 'overdue' }) {
  return (
    <span className={`inline-block text-[11px] px-2 py-0.5 rounded font-medium ${statusStyles[status]}`}>
      {statusLabels[status]}
    </span>
  )
}

// ── ProgressBar ───────────────────────────────────────────────────────────────
export function ProgressBar({ ratio, color }: { ratio: number; color: string }) {
  return (
    <div className="h-1.5 bg-white/10 rounded-full">
      <div className="h-1.5 rounded-full transition-all" style={{ width: `${Math.min(100, ratio * 100)}%`, background: color }} />
    </div>
  )
}

// ── SectionTitle ──────────────────────────────────────────────────────────────
export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] uppercase tracking-[1.5px] text-brand-sand/50 font-medium mb-4">
      {children}
    </div>
  )
}

// ── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-bg-card border border-brand-sand/20 rounded-xl p-5 ${className}`}>
      {children}
    </div>
  )
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <div className="text-sm font-medium text-brand-sand mb-4">{children}</div>
}

// ── AlertBox ──────────────────────────────────────────────────────────────────
export function AlertBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-[#E24B4A]/10 border border-[#E24B4A]/30 rounded-lg px-4 py-3 text-sm text-[#f09595] flex items-center gap-2 mb-4">
      <span className="text-lg">⚠</span>
      {children}
    </div>
  )
}

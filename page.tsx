'use client'
import React from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts'
import { DashboardData, ClientRow } from '../../types'
import { KpiCard, Card, CardTitle, SectionTitle, AlertBox, StatusBadge, formatRub, trafficLight } from '../ui'

// ── Custom tooltip ─────────────────────────────────────────────────────────
function RubTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-surface border border-brand-sand/20 rounded-lg px-3 py-2 text-sm text-brand-light shadow-lg">
      <div className="text-brand-sand/60 text-xs mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color }}>{p.name}: {formatRub(p.value, true)}</div>
      ))}
    </div>
  )
}

// ── Gauge SVG ──────────────────────────────────────────────────────────────
function GaugeSvg({ ratio }: { ratio: number }) {
  const r = 70, cx = 90, cy = 90
  const startAngle = Math.PI   // left
  const endAngle   = 0          // right
  const angle      = startAngle - ratio * Math.PI
  const x = cx + r * Math.cos(angle), y = cy - r * Math.sin(angle)
  const arcFlag = ratio > 0.5 ? 1 : 0

  const trackD = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`
  const fillD  = `M ${cx - r} ${cy} A ${r} ${r} 0 ${arcFlag} 1 ${x} ${y}`

  const color = ratio >= 0.9 ? '#639922' : ratio >= 0.7 ? '#BA7517' : '#E24B4A'
  const pctLabel = `${Math.round(ratio * 100)}%`

  return (
    <svg viewBox="0 0 180 100" className="w-full max-w-[220px]">
      <path d={trackD} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="16" strokeLinecap="round" />
      <path d={fillD}  fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="22" fontWeight="500" fill="#F6F7F7">{pctLabel}</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fill="rgba(246,247,247,0.5)">выполнение</text>
    </svg>
  )
}

// ── Overdue clients sorted by risk ────────────────────────────────────────
function overdueClients(clients: ClientRow[]) {
  return clients
    .filter(c => c.paymentStatus === 'overdue')
    .sort((a, b) => b.overdueDays - a.overdueDays || b.surcharge - a.surcharge)
    .slice(0, 6)
}

// ── Plan/fact data for progress rows ──────────────────────────────────────
function PlanFactRow({ label, fact, plan, color }: { label: string; fact: number; plan: number; color: string }) {
  const r = plan ? Math.min(1, fact / plan) : 0
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-brand-sand/10 last:border-0">
      <span className="text-sm text-brand-sand/60 w-28 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-white/10 rounded-full">
        <div className="h-1.5 rounded-full" style={{ width: `${r * 100}%`, background: color }} />
      </div>
      <span className="text-sm font-medium w-28 text-right" style={{ color }}>
        {formatRub(fact, true)} / {formatRub(plan, true)}
      </span>
    </div>
  )
}

// ── Weekly mock data (replace with real weekly breakdown when available) ───
function weeklyData(revenueFact: number) {
  // Distributes fact revenue across 4 weeks with slight randomness
  const w = [0.20, 0.28, 0.35, 0.17].map(p => Math.round(revenueFact * p))
  const planW = Math.round(revenueFact / 0.646 / 4)
  return ['Нед. 1', 'Нед. 2', 'Нед. 3', 'Нед. 4'].map((label, i) => ({
    label,
    fact: w[i],
    plan: planW,
  }))
}

// ── Component ─────────────────────────────────────────────────────────────
export default function SummaryScreen({ data }: { data: DashboardData }) {
  const { kpi, clients } = data
  const clientRatio  = kpi.clientsPlan  ? kpi.clientsFact  / kpi.clientsPlan  : 0
  const revenueRatio = kpi.revenuePlan  ? kpi.revenueFact  / kpi.revenuePlan  : 0
  const overduePct   = kpi.clientsFact  ? kpi.overdueCount / kpi.clientsFact  : 0
  const chartData    = weeklyData(kpi.revenueFact)
  const topOverdue   = overdueClients(clients)

  const daysInMonth  = 31
  const today        = new Date().getDate()
  const forecast     = Math.round(kpi.revenueFact / today * daysInMonth)

  return (
    <div className="space-y-6">
      <SectionTitle>Ключевые показатели — текущий месяц</SectionTitle>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <KpiCard
          label="Клиенты"
          value={String(kpi.clientsFact)}
          plan={String(kpi.clientsPlan)}
          pctText={`${Math.round(clientRatio * 100)}%`}
          light={trafficLight(clientRatio)}
          delta={kpi.clientsFact - kpi.clientsPlan < 0 ? `${kpi.clientsFact - kpi.clientsPlan}` : `+${kpi.clientsFact - kpi.clientsPlan}`}
        />
        <KpiCard
          label="Поступления"
          value={formatRub(kpi.revenueFact, true)}
          plan={formatRub(kpi.revenuePlan, true)}
          pctText={`${Math.round(revenueRatio * 100)}%`}
          light={trafficLight(revenueRatio)}
          delta={formatRub(kpi.revenueFact - kpi.revenuePlan, true)}
        />
        <KpiCard
          label="Просроченная дебиторка"
          value={formatRub(kpi.overdueDebt, true)}
          plan={`от ${formatRub(kpi.totalDebt, true)}`}
          pctText={`${Math.round((kpi.overdueDebt / (kpi.totalDebt || 1)) * 100)}%`}
          light={kpi.overdueDebt > 0 ? 'red' : 'green'}
          delta={`${kpi.overdueCount} кл.`}
        />
        <KpiCard
          label="Платёжная дисциплина"
          value={`${Math.round((1 - overduePct) * 100)}%`}
          plan={`${kpi.overdueCount} просроч.`}
          light={overduePct > 0.3 ? 'red' : overduePct > 0.15 ? 'yellow' : 'green'}
          delta={`${kpi.paidCount} оплачено`}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Gauge + plan/fact */}
        <Card>
          <CardTitle>План / факт — контроль месяца</CardTitle>
          <div className="flex flex-col items-center mb-4">
            <GaugeSvg ratio={revenueRatio} />
            <div className="text-xs text-brand-sand/50 mt-1">
              Прогноз до конца месяца: {formatRub(forecast, true)}
            </div>
          </div>
          <PlanFactRow label="Клиенты" fact={kpi.clientsFact} plan={kpi.clientsPlan} color="#BA7517" />
          <PlanFactRow label="Поступления" fact={kpi.revenueFact} plan={kpi.revenuePlan} color="#E24B4A" />
          <PlanFactRow label="Контракты" fact={kpi.totalContracts} plan={kpi.revenuePlan * 1.2} color="#639922" />
        </Card>

        {/* Top overdue */}
        <Card>
          <CardTitle>Просроченные — топ рисков</CardTitle>
          {topOverdue.length > 0 && (
            <AlertBox>
              {topOverdue.length} клиент{topOverdue.length > 1 ? 'а' : ''} с просрочкой — {formatRub(topOverdue.reduce((s,c) => s + c.surcharge, 0), true)}
            </AlertBox>
          )}
          {topOverdue.length === 0 && (
            <div className="text-sm text-[#97c459] py-4 text-center">✓ Просроченных платежей нет</div>
          )}
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-sand/15">
                <th className="text-left text-[11px] uppercase tracking-wide text-brand-sand/50 pb-2 font-medium">Клиент</th>
                <th className="text-left text-[11px] uppercase tracking-wide text-brand-sand/50 pb-2 font-medium">Менеджер</th>
                <th className="text-right text-[11px] uppercase tracking-wide text-brand-sand/50 pb-2 font-medium">Сумма</th>
                <th className="text-right text-[11px] uppercase tracking-wide text-brand-sand/50 pb-2 font-medium">Дней</th>
              </tr>
            </thead>
            <tbody>
              {topOverdue.map(c => (
                <tr key={c.id} className="border-b border-brand-sand/8 last:border-0">
                  <td className="py-2 text-brand-light">{c.name}</td>
                  <td className="py-2 text-brand-sand/70">{c.manager}</td>
                  <td className="py-2 text-right font-medium" style={{ color: c.overdueDays > 30 ? '#f09595' : '#FAC775' }}>
                    {formatRub(c.surcharge, true)}
                  </td>
                  <td className="py-2 text-right">
                    <span className={`text-[11px] px-2 py-0.5 rounded font-medium ${c.overdueDays > 30 ? 'bg-[#E24B4A]/20 text-[#f09595]' : 'bg-[#BA7517]/20 text-[#FAC775]'}`}>
                      {c.overdueDays}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      {/* Weekly chart */}
      <Card>
        <CardTitle>Динамика поступлений по неделям</CardTitle>
        <div className="flex gap-4 mb-4 text-xs text-brand-sand/50">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#CEBD9B]/70 inline-block" />Факт</span>
          <span className="flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed border-[#E24B4A]/60 inline-block" />План</span>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} barCategoryGap="30%">
            <XAxis dataKey="label" tick={{ fill: '#9aacb0', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#9aacb0', fontSize: 11 }} axisLine={false} tickLine={false}
                   tickFormatter={v => formatRub(v, true)} />
            <Tooltip content={<RubTooltip />} cursor={{ fill: 'rgba(206,189,155,0.05)' }} />
            <Bar dataKey="fact" name="Факт" fill="#CEBD9B" fillOpacity={0.7} radius={[4,4,0,0]} />
            <ReferenceLine y={chartData[0]?.plan} stroke="#E24B4A" strokeDasharray="4 4" strokeOpacity={0.7} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}

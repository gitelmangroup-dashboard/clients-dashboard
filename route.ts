'use client'
import React from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, Legend,
} from 'recharts'
import { DashboardData, ManagerStats } from '../../types'
import { Card, CardTitle, SectionTitle, formatRub, trafficLight } from '../ui'

function RubTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-bg-surface border border-brand-sand/20 rounded-lg px-3 py-2 text-sm text-brand-light shadow-lg">
      <div className="text-brand-sand/60 text-xs mb-1">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' ? formatRub(p.value, true) : p.value}
        </div>
      ))}
    </div>
  )
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#BA7517]/30 text-[#FAC775] font-medium">🥇</span>
  if (rank === 2) return <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/10 text-brand-sand/60 font-medium">🥈</span>
  if (rank === 3) return <span className="text-[11px] px-1.5 py-0.5 rounded bg-white/10 text-brand-sand/60 font-medium">🥉</span>
  return <span className="text-sm text-brand-sand/40">{rank}</span>
}

export default function ManagersScreen({ data }: { data: DashboardData }) {
  const { managers } = data

  const byRevenue  = [...managers].sort((a,b) => b.totalContracts   - a.totalContracts)
  const byOverdue  = [...managers].sort((a,b) => b.overdueDebt       - a.overdueDebt).filter(m => m.overdueDebt > 0)
  const byClients  = [...managers].sort((a,b) => b.clientCount       - a.clientCount)

  const maxRevenue = byRevenue[0]?.totalContracts || 1

  const chartData = managers.map(m => ({
    name:         m.name,
    'Предоплаты': m.totalPrepayments,
    'Просрочено': m.overdueDebt,
  }))

  return (
    <div className="space-y-6">
      <SectionTitle>Эффективность менеджеров</SectionTitle>

      {/* Stacked bar */}
      <Card>
        <CardTitle>Поступления и просроченная дебиторка по менеджерам</CardTitle>
        <div className="flex gap-4 mb-4 text-xs text-brand-sand/50">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#639922] inline-block" />Предоплаты</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#E24B4A]/70 inline-block" />Просрочено</span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} layout="vertical" barCategoryGap="25%">
            <XAxis type="number" tick={{ fill: '#9aacb0', fontSize: 11 }} axisLine={false} tickLine={false}
                   tickFormatter={v => formatRub(v, true)} />
            <YAxis type="category" dataKey="name" tick={{ fill: '#9aacb0', fontSize: 12 }} axisLine={false} tickLine={false} width={90} />
            <Tooltip content={<RubTooltip />} cursor={{ fill: 'rgba(206,189,155,0.05)' }} />
            <Bar dataKey="Предоплаты" fill="#639922" radius={[0,3,3,0]} stackId="a" />
            <Bar dataKey="Просрочено" fill="#E24B4A" fillOpacity={0.7} radius={[0,3,3,0]} stackId="a" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Leaderboard by revenue */}
        <Card>
          <CardTitle>Топ по выручке</CardTitle>
          <div className="space-y-3">
            {byRevenue.map((m, i) => (
              <div key={m.name} className="flex items-center gap-3">
                <div className="w-7 text-center shrink-0"><RankBadge rank={i + 1} /></div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-brand-light truncate">{m.name}</div>
                  <div className="h-1.5 bg-white/10 rounded-full mt-1">
                    <div className="h-1.5 rounded-full bg-brand-sand/70"
                         style={{ width: `${(m.totalContracts / maxRevenue) * 100}%` }} />
                  </div>
                </div>
                <div className="text-sm font-medium text-brand-sand/80 w-16 text-right shrink-0">
                  {formatRub(m.totalContracts, true)}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* By clients */}
        <Card>
          <CardTitle>Топ по клиентам</CardTitle>
          <div className="space-y-3">
            {byClients.map((m, i) => (
              <div key={m.name} className="flex items-center gap-3">
                <div className="w-7 text-center shrink-0"><RankBadge rank={i + 1} /></div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-brand-light truncate">{m.name}</div>
                  <div className="h-1.5 bg-white/10 rounded-full mt-1">
                    <div className="h-1.5 rounded-full bg-[#CEBD9B]/60"
                         style={{ width: `${(m.clientCount / (byClients[0]?.clientCount || 1)) * 100}%` }} />
                  </div>
                </div>
                <div className="text-sm font-medium text-brand-sand/80 w-10 text-right shrink-0">
                  {m.clientCount}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Anti-rating overdue */}
        <Card>
          <CardTitle>Антирейтинг — просрочка</CardTitle>
          {byOverdue.length === 0 ? (
            <div className="text-sm text-[#97c459] py-4 text-center">✓ Просроченных нет</div>
          ) : (
            <div className="space-y-3">
              {byOverdue.map((m, i) => (
                <div key={m.name} className="flex items-center gap-3">
                  <div className="w-6 text-center text-sm text-brand-sand/40 shrink-0">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-brand-light truncate">{m.name}</div>
                    <div className="text-xs text-brand-sand/50">{Math.round(m.overdueRatio * 100)}% клиентов</div>
                  </div>
                  <div className="text-sm font-medium text-[#f09595] shrink-0">
                    {formatRub(m.overdueDebt, true)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Detailed table */}
      <Card>
        <CardTitle>Детальные показатели</CardTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-sand/15">
                {['Менеджер','Клиентов','Контракты','Предоплаты','Дебиторка','Просрочено','Ср. чек','% просрочки'].map(h => (
                  <th key={h} className="text-left text-[11px] uppercase tracking-wide text-brand-sand/40 pb-2 font-medium pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {byRevenue.map(m => {
                const overduePct = Math.round(m.overdueRatio * 100)
                const light = trafficLight(1 - m.overdueRatio)
                return (
                  <tr key={m.name} className="border-b border-brand-sand/8 last:border-0 hover:bg-white/3 transition-colors">
                    <td className="py-2.5 font-medium text-brand-light pr-4">{m.name}</td>
                    <td className="py-2.5 text-brand-sand/80 pr-4">{m.clientCount}</td>
                    <td className="py-2.5 text-[#97c459] pr-4">{formatRub(m.totalContracts, true)}</td>
                    <td className="py-2.5 text-brand-sand/80 pr-4">{formatRub(m.totalPrepayments, true)}</td>
                    <td className="py-2.5 text-brand-sand/60 pr-4">{formatRub(m.totalDebt, true)}</td>
                    <td className="py-2.5 pr-4" style={{ color: m.overdueDebt > 0 ? '#f09595' : '#97c459' }}>
                      {m.overdueDebt > 0 ? formatRub(m.overdueDebt, true) : '—'}
                    </td>
                    <td className="py-2.5 text-brand-sand/60 pr-4">{formatRub(m.avgCheck, true)}</td>
                    <td className="py-2.5">
                      <span className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                        overduePct > 25 ? 'bg-[#E24B4A]/20 text-[#f09595]'
                      : overduePct > 10 ? 'bg-[#BA7517]/20 text-[#FAC775]'
                      : 'bg-[#3B6D11]/20 text-[#97c459]'}`}>
                        {overduePct}%
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

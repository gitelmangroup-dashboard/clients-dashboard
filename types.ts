'use client'
import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { DashboardData } from '../../types'
import { Card, CardTitle, SectionTitle, KpiCard, formatRub, trafficLight } from '../ui'

function WaterfallRow({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total ? Math.min(100, (value / total) * 100) : 0
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-brand-sand/8 last:border-0">
      <span className="text-sm text-brand-sand/60 w-36 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-white/10 rounded-full">
        <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="text-sm font-medium w-20 text-right" style={{ color }}>{formatRub(value, true)}</span>
      <span className="text-xs text-brand-sand/40 w-10 text-right">{Math.round(pct)}%</span>
    </div>
  )
}

export default function FinanceScreen({ data }: { data: DashboardData }) {
  const { kpi, clients } = data

  // Histogram: distribution of contract sizes
  const buckets = [
    { label: 'до 150К',     min: 0,       max: 150000   },
    { label: '150–300К',    min: 150000,  max: 300000   },
    { label: '300–500К',    min: 300000,  max: 500000   },
    { label: '500К–1М',     min: 500000,  max: 1000000  },
    { label: '1М+',         min: 1000000, max: Infinity },
  ]
  const histData = buckets.map(b => ({
    label: b.label,
    count: clients.filter(c => c.contractAmount >= b.min && c.contractAmount < b.max).length,
  }))

  // Debt histogram
  const debtBuckets = [
    { label: 'до 50К',   min: 0,      max: 50000  },
    { label: '50–150К',  min: 50000,  max: 150000 },
    { label: '150–300К', min: 150000, max: 300000 },
    { label: '300К+',    min: 300000, max: Infinity },
  ]
  const debtHistData = debtBuckets.map(b => ({
    label: b.label,
    count: clients.filter(c => c.surcharge >= b.min && c.surcharge < b.max && c.surcharge > 0).length,
  }))

  return (
    <div className="space-y-6">
      <SectionTitle>Финансовая аналитика</SectionTitle>

      <div className="grid grid-cols-2 xl:grid-cols-3 gap-3">
        <KpiCard label="Сумма контрактов"      value={formatRub(kpi.totalContracts, true)}  light="green" />
        <KpiCard label="Cash Collected Ratio"  value={`${Math.round(kpi.cashRatio * 100)}%`}
          light={trafficLight(kpi.cashRatio)} />
        <KpiCard label="Остаток к получению"   value={formatRub(kpi.totalDebt, true)}        light="yellow" />
        <KpiCard label="Средняя предоплата"    value={formatRub(kpi.avgPrepayment, true)}    light="green" />
        <KpiCard label="Средний долг"          value={formatRub(kpi.avgDebt, true)}          light="yellow" />
        <KpiCard label="Средний чек"           value={formatRub(kpi.avgCheck, true)}         light="green" />
      </div>

      {/* Waterfall */}
      <Card>
        <CardTitle>Структура денежных потоков (водопад)</CardTitle>
        <WaterfallRow label="Сумма контрактов"  value={kpi.totalContracts}   total={kpi.totalContracts} color="#CEBD9B" />
        <WaterfallRow label="Получено (предоп.)" value={kpi.revenueFact}     total={kpi.totalContracts} color="#639922" />
        <WaterfallRow label="Ожидается доплат"  value={kpi.expectedDebt}    total={kpi.totalContracts} color="#BA7517" />
        <WaterfallRow label="Просроченная деб." value={kpi.overdueDebt}     total={kpi.totalContracts} color="#E24B4A" />
        <div className="mt-4 pt-4 border-t border-brand-sand/15 flex justify-between text-sm">
          <span className="text-brand-sand/50">Неоплаченный остаток</span>
          <span className="font-medium text-brand-light">{formatRub(kpi.totalDebt, true)}</span>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Contract size histogram */}
        <Card>
          <CardTitle>Распределение по размеру контракта</CardTitle>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={histData} barCategoryGap="25%">
              <XAxis dataKey="label" tick={{ fill: '#9aacb0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9aacb0', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                formatter={(v: number) => [`${v} клиент${v === 1 ? '' : v < 5 ? 'а' : 'ов'}`, 'Количество']}
                cursor={{ fill: 'rgba(206,189,155,0.05)' }}
              />
              <Bar dataKey="count" name="Клиентов" fill="#CEBD9B" fillOpacity={0.65} radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Debt size histogram */}
        <Card>
          <CardTitle>Распределение по размеру долга</CardTitle>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={debtHistData} barCategoryGap="25%">
              <XAxis dataKey="label" tick={{ fill: '#9aacb0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9aacb0', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                formatter={(v: number) => [`${v} клиент${v === 1 ? '' : v < 5 ? 'а' : 'ов'}`, 'Количество']}
                cursor={{ fill: 'rgba(206,189,155,0.05)' }}
              />
              <Bar dataKey="count" name="Клиентов" radius={[4,4,0,0]}>
                {debtHistData.map((e, i) => (
                  <Cell key={i} fill={i === debtHistData.length - 1 ? '#E24B4A' : '#A89268'} fillOpacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}

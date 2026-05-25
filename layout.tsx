'use client'
import React, { useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts'
import { DashboardData, ClientRow } from '../../types'
import { Card, CardTitle, SectionTitle, KpiCard, StatusBadge, formatRub, trafficLight } from '../ui'

type SortKey = 'surcharge' | 'overdueDays' | 'contractAmount'

function DebtorTable({ clients }: { clients: ClientRow[] }) {
  const [sort, setSort] = useState<SortKey>('overdueDays')
  const [filter, setFilter] = useState<'all' | 'overdue' | 'expected' | 'paid'>('all')

  const filtered = clients
    .filter(c => filter === 'all' || c.paymentStatus === filter)
    .sort((a, b) => b[sort] - a[sort])

  const th = (label: string, key: SortKey) => (
    <th
      className={`text-left text-[11px] uppercase tracking-wide pb-2 font-medium cursor-pointer select-none
        ${sort === key ? 'text-brand-sand' : 'text-brand-sand/40'}`}
      onClick={() => setSort(key)}
    >
      {label} {sort === key ? '↓' : ''}
    </th>
  )

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {(['all','overdue','expected','paid'] as const).map(f => (
          <button key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded-lg border transition-all
              ${filter === f
                ? 'bg-brand-sand/15 border-brand-sand/40 text-brand-sand'
                : 'bg-transparent border-brand-sand/15 text-brand-sand/40 hover:text-brand-sand/60'}`}
          >
            {f === 'all' ? 'Все' : f === 'overdue' ? 'Просрочено' : f === 'expected' ? 'Ожидается' : 'Оплачено'}
            {' '}
            <span className="opacity-60">({f === 'all' ? clients.length : clients.filter(c => c.paymentStatus === f).length})</span>
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-sand/15">
              <th className="text-left text-[11px] uppercase tracking-wide text-brand-sand/40 pb-2 font-medium">Клиент</th>
              <th className="text-left text-[11px] uppercase tracking-wide text-brand-sand/40 pb-2 font-medium">Менеджер</th>
              {th('Контракт', 'contractAmount')}
              {th('Доплата', 'surcharge')}
              <th className="text-left text-[11px] uppercase tracking-wide text-brand-sand/40 pb-2 font-medium">Дата</th>
              {th('Дней', 'overdueDays')}
              <th className="text-left text-[11px] uppercase tracking-wide text-brand-sand/40 pb-2 font-medium">Статус</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="border-b border-brand-sand/8 last:border-0 hover:bg-white/3 transition-colors">
                <td className="py-2.5 text-brand-light font-medium">{c.name}</td>
                <td className="py-2.5 text-brand-sand/70">{c.manager}</td>
                <td className="py-2.5 text-brand-sand/80">{formatRub(c.contractAmount, true)}</td>
                <td className="py-2.5 font-medium" style={{
                  color: c.paymentStatus === 'overdue' ? '#f09595'
                       : c.paymentStatus === 'expected' ? '#FAC775'
                       : '#97c459'
                }}>
                  {c.surcharge > 0 ? formatRub(c.surcharge, true) : '—'}
                </td>
                <td className="py-2.5 text-brand-sand/60 font-mono text-[12px]">
                  {c.surchargeDate || '—'}
                </td>
                <td className="py-2.5">
                  {c.overdueDays > 0 ? (
                    <span className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                      c.overdueDays > 30 ? 'bg-[#E24B4A]/20 text-[#f09595]' : 'bg-[#BA7517]/20 text-[#FAC775]'
                    }`}>{c.overdueDays}</span>
                  ) : '—'}
                </td>
                <td className="py-2.5"><StatusBadge status={c.paymentStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center text-brand-sand/40 text-sm py-8">Нет данных</div>
        )}
      </div>
    </div>
  )
}

const COLORS = { paid: '#639922', expected: '#BA7517', overdue: '#E24B4A' }

export default function DebtScreen({ data }: { data: DashboardData }) {
  const { kpi, clients } = data

  const pieData = [
    { name: 'Оплачено',   value: kpi.paidCount,     color: COLORS.paid     },
    { name: 'Ожидается',  value: kpi.expectedCount, color: COLORS.expected },
    { name: 'Просрочено', value: kpi.overdueCount,  color: COLORS.overdue  },
  ].filter(d => d.value > 0)

  const waterfallData = [
    { label: 'Контракты',  value: kpi.totalContracts, color: '#CEBD9B' },
    { label: 'Предоплаты', value: kpi.revenueFact,    color: '#639922' },
    { label: 'Ожидается',  value: kpi.expectedDebt,   color: '#BA7517' },
    { label: 'Просрочено', value: kpi.overdueDebt,    color: '#E24B4A' },
  ]

  return (
    <div className="space-y-6">
      <SectionTitle>Аналитика дебиторской задолженности</SectionTitle>

      <div className="grid grid-cols-2 xl:grid-cols-5 gap-3">
        <KpiCard label="Сумма контрактов"  value={formatRub(kpi.totalContracts, true)} light="green" />
        <KpiCard label="Получено предоплат" value={formatRub(kpi.revenueFact, true)}
          pctText={`${Math.round(kpi.cashRatio * 100)}%`} light={trafficLight(kpi.cashRatio)} />
        <KpiCard label="Ожидается доплат"  value={formatRub(kpi.expectedDebt, true)} light="yellow" />
        <KpiCard label="Просрочено"        value={formatRub(kpi.overdueDebt, true)}
          light={kpi.overdueDebt > 0 ? 'red' : 'green'}
          delta={`${kpi.overdueCount} кл.`} />
        <KpiCard label="Средний чек"       value={formatRub(kpi.avgCheck, true)} light="green" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Donut */}
        <Card>
          <CardTitle>Распределение по статусам оплаты</CardTitle>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={72}
                     dataKey="value" paddingAngle={3}>
                  {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip formatter={(v: number, name: string) => [`${v} кл.`, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {[
                { label: 'Оплачено',   count: kpi.paidCount,     sum: clients.filter(c=>c.paymentStatus==='paid').reduce((s,c)=>s+c.prepayment,0),     color: '#639922' },
                { label: 'Ожидается',  count: kpi.expectedCount, sum: kpi.expectedDebt, color: '#BA7517' },
                { label: 'Просрочено', count: kpi.overdueCount,  sum: kpi.overdueDebt,  color: '#E24B4A' },
              ].map(item => (
                <div key={item.label} className="flex items-start gap-2.5">
                  <span className="w-2.5 h-2.5 rounded-sm mt-1 shrink-0" style={{ background: item.color }} />
                  <div>
                    <div className="text-sm text-brand-light">{item.label} — <strong>{item.count}</strong> кл.</div>
                    <div className="text-xs text-brand-sand/50">{formatRub(item.sum, true)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Stacked bar */}
          <div className="mt-4 h-3 rounded-full flex gap-0.5 overflow-hidden">
            {pieData.map(d => (
              <div key={d.name} style={{ flex: d.value, background: d.color }} />
            ))}
          </div>
          <div className="flex justify-between text-[11px] text-brand-sand/40 mt-1">
            <span>{kpi.paidCount ? Math.round(kpi.paidCount / kpi.clientsFact * 100) : 0}% оплачено</span>
            <span>{kpi.expectedCount ? Math.round(kpi.expectedCount / kpi.clientsFact * 100) : 0}% ждём</span>
            <span>{kpi.overdueCount ? Math.round(kpi.overdueCount / kpi.clientsFact * 100) : 0}% просрочено</span>
          </div>
        </Card>

        {/* Waterfall */}
        <Card>
          <CardTitle>Структура денежных потоков</CardTitle>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={waterfallData} barCategoryGap="30%">
              <XAxis dataKey="label" tick={{ fill: '#9aacb0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9aacb0', fontSize: 10 }} axisLine={false} tickLine={false}
                     tickFormatter={v => formatRub(v, true)} />
              <Tooltip formatter={(v: number) => formatRub(v)} cursor={{ fill: 'rgba(206,189,155,0.05)' }} />
              <Bar dataKey="value" radius={[4,4,0,0]}>
                {waterfallData.map((e, i) => <Cell key={i} fill={e.color} fillOpacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Full table */}
      <Card>
        <CardTitle>Детальная таблица клиентов</CardTitle>
        <DebtorTable clients={clients} />
      </Card>
    </div>
  )
}

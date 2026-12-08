import { useMemo, useState } from 'react'
import { BarChart, ChartCard, ExportMenu, Field, FilterBar, LineChart, Page, PageHeader, Section, SelectMenu, StatCard, StatGrid, fmt, Icon } from '@thepoet21/ui'
import { byDepartment, departments, monthlySeries, useInvoices, type Invoice } from '../data/mock'
import { compactMoney, exportDefaults, money } from '../lib/money'

const short = (n: number) => compactMoney(n).replace(/^\w+ /, '')

export function ReportsPage() {
  const all = useInvoices()
  const [dept, setDept] = useState('')
  const [period, setPeriod] = useState('12')

  const list = useMemo(() => all.filter((i) => !dept || i.department === dept), [all, dept])
  const months = useMemo(() => monthlySeries(list).slice(-Number(period)), [list, period])
  const depts = useMemo(() => byDepartment(all), [all])

  const invoiced = months.reduce((s, m) => s + m.invoiced, 0)
  const collected = months.reduce((s, m) => s + m.collected, 0)
  const rate = invoiced ? collected / invoiced : 0

  // Ageing buckets for the receivables report
  const ageing = useMemo(() => {
    const now = new Date('2026-11-15').getTime()
    const buckets = [
      { bucket: 'Current', min: -Infinity, max: 0 },
      { bucket: '1–30 days', min: 1, max: 30 },
      { bucket: '31–60 days', min: 31, max: 60 },
      { bucket: '61–90 days', min: 61, max: 90 },
      { bucket: '90+ days', min: 91, max: Infinity },
    ].map((b) => ({ ...b, count: 0, amount: 0 }))
    list
      .filter((i: Invoice) => i.status !== 'paid' && i.status !== 'cancelled' && i.status !== 'draft')
      .forEach((i) => {
        const days = Math.floor((now - new Date(i.due).getTime()) / 86400000)
        const b = buckets.find((x) => days >= x.min && days <= x.max)!
        b.count++
        b.amount += i.amount - i.paid
      })
    return buckets
  }, [list])

  const subtitle = `${dept || 'All departments'} · last ${period} months`

  return (
    <Page>
      <PageHeader icon="chart-bar" title="Reports" subtitle="Collections, ageing and departmental performance.">
        <ExportMenu
          label="Export report"
          rows={months}
          columns={[
            { header: 'Month', value: (r) => r.month },
            { header: 'Invoiced', value: (r) => r.invoiced, format: 'money', total: true },
            { header: 'Collected', value: (r) => r.collected, format: 'money', total: true },
            { header: 'Collection rate', value: (r) => (r.invoiced ? r.collected / r.invoiced : 0), format: 'percent' },
          ]}
          options={{ ...exportDefaults, filename: 'collections-report', title: 'Monthly collections report', subtitle, sheetName: 'Collections' }}
        />
      </PageHeader>

      <FilterBar>
        <Field label="Department" className="w-52">
          <SelectMenu value={dept || null} onChange={(v) => setDept(v ?? '')} clearable placeholder="All departments" options={departments.map((d) => ({ value: d, label: d }))} />
        </Field>
        <Field label="Period" className="w-40">
          <SelectMenu value={period} onChange={(v) => setPeriod(v ?? '12')} options={[{ value: '3', label: 'Last 3 months' }, { value: '6', label: 'Last 6 months' }, { value: '12', label: 'Last 12 months' }]} />
        </Field>
      </FilterBar>

      <StatGrid columns={3}>
        <StatCard label="Invoiced" value={compactMoney(invoiced)} sub={subtitle} />
        <StatCard label="Collected" value={compactMoney(collected)} tone="green" sub={money(collected)} />
        <StatCard label="Collection rate" value={fmt.percent(rate)} tone={rate >= 0.8 ? 'green' : rate >= 0.6 ? 'amber' : 'red'} sub="Target 80%" />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Monthly invoiced vs collected"
          description={subtitle}
          data={months}
          columns={[
            { header: 'Month', value: (r) => r.month },
            { header: 'Invoiced', value: (r) => r.invoiced, format: 'money', total: true },
            { header: 'Collected', value: (r) => r.collected, format: 'money', total: true },
          ]}
          exportOptions={{ ...exportDefaults, filename: 'monthly-collections', title: 'Monthly invoiced vs collected', subtitle }}
        >
          <BarChart
            data={months}
            x="month"
            series={[
              { key: 'invoiced', label: 'Invoiced' },
              { key: 'collected', label: 'Collected' },
            ]}
            valueFormat={short}
          />
        </ChartCard>
        <ChartCard
          title="Collection rate trend"
          description="Share of invoiced value collected"
          data={months}
          columns={[
            { header: 'Month', value: (r) => r.month },
            { header: 'Rate', value: (r) => (r.invoiced ? r.collected / r.invoiced : 0), format: 'percent' },
          ]}
          exportOptions={{ ...exportDefaults, filename: 'collection-rate', title: 'Collection rate trend', subtitle }}
        >
          <LineChart
            data={months.map((m) => ({ month: m.month, rate: m.invoiced ? Math.round((m.collected / m.invoiced) * 100) : 0 }))}
            x="month"
            series={[{ key: 'rate', label: 'Collection rate' }]}
            valueFormat={(n) => `${n}%`}
          />
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section
          title="Receivables ageing"
          description="Unpaid balances by days past due"
          flush
          action={
            <ExportMenu
              size="sm"
              rows={ageing}
              columns={[
                { header: 'Age', value: (r) => r.bucket },
                { header: 'Invoices', value: (r) => r.count, format: 'integer', total: true },
                { header: 'Balance', value: (r) => r.amount, format: 'money', total: true },
              ]}
              options={{ ...exportDefaults, filename: 'receivables-ageing', title: 'Receivables ageing', subtitle: dept || 'All departments', sheetName: 'Ageing' }}
            />
          }
        >
          <table className="w-full text-sm">
            <thead className="bg-subtle/60 text-left text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Age</th>
                <th className="px-5 py-2.5 text-right font-semibold">Invoices</th>
                <th className="px-5 py-2.5 text-right font-semibold">Balance</th>
              </tr>
            </thead>
            <tbody>
              {ageing.map((b) => (
                <tr key={b.bucket} className="border-t border-line">
                  <td className="px-5 py-3 font-medium">{b.bucket}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{b.count}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{money(b.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-line bg-subtle/40 font-semibold">
                <td className="px-5 py-3">Total</td>
                <td className="px-5 py-3 text-right tabular-nums">{ageing.reduce((s, b) => s + b.count, 0)}</td>
                <td className="px-5 py-3 text-right tabular-nums">{money(ageing.reduce((s, b) => s + b.amount, 0))}</td>
              </tr>
            </tfoot>
          </table>
        </Section>
        <ChartCard
          title="Revenue by department"
          description="All time, excluding cancelled"
          data={depts}
          columns={[
            { header: 'Department', value: (r) => r.label },
            { header: 'Revenue', value: (r) => r.value, format: 'money', total: true },
          ]}
          exportOptions={{ ...exportDefaults, filename: 'revenue-by-department', title: 'Revenue by department' }}
          action={<Icon name="file-sheet" className="size-4 text-muted" aria-hidden />}
        >
          <BarChart data={depts} x="label" series={[{ key: 'value', label: 'Revenue' }]} horizontal valueFormat={short} height={240} />
        </ChartCard>
      </div>
    </Page>
  )
}

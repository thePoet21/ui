import { useMemo, useState } from 'react'
import { AreaChart, BarList, KLink, Button, ChartCard, DonutChart, Page, PageHeader, Section, StatCard, StatGrid, StatusBadge, Timeline } from '@thepoet21/ui'
import { activity, byDepartment, monthlySeries, useInvoices } from '../data/mock'
import { compactMoney, date, exportDefaults, money } from '../lib/money'
import { useAuth } from '../lib/auth'

export function DashboardPage() {
  const list = useInvoices()
  const { user } = useAuth()
  const [range, setRange] = useState('12m')
  const months = useMemo(() => monthlySeries(list), [list])
  const shown = range === '6m' ? months.slice(-6) : months
  const depts = useMemo(() => byDepartment(list), [list])

  const live = list.filter((i) => i.status !== 'cancelled' && i.status !== 'draft')
  const outstanding = live.reduce((s, i) => s + i.amount - i.paid, 0)
  const overdue = list.filter((i) => i.status === 'overdue')
  const thisMonth = months.at(-1)!
  const lastMonth = months.at(-2)!
  const delta = (a: number, b: number) => (b ? (a - b) / b : 0)

  const customers = useMemo(() => {
    const map = new Map<string, number>()
    live.forEach((i) => map.set(i.customer, (map.get(i.customer) ?? 0) + i.amount))
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [live])

  return (
    <Page>
      <PageHeader icon="dashboard" title={`Good morning, ${user?.name.split(' ')[0] ?? ''}`} subtitle="Here's how invoicing and collections are tracking this month.">
        <Button variant="outline" href="/reports">
          View reports
        </Button>
        <Button icon="plus" href="/invoices?new=1">
          New invoice
        </Button>
      </PageHeader>

      <StatGrid>
        <StatCard label="Invoiced this month" value={compactMoney(thisMonth.invoiced)} icon="invoice" delta={delta(thisMonth.invoiced, lastMonth.invoiced)} trend={months.map((m) => m.invoiced)} />
        <StatCard label="Collected" value={compactMoney(thisMonth.collected)} icon="cash" tone="green" delta={delta(thisMonth.collected, lastMonth.collected)} trend={months.map((m) => m.collected)} />
        <StatCard label="Outstanding" value={compactMoney(outstanding)} icon="wallet" tone="amber" sub={`${live.filter((i) => i.paid < i.amount).length} open invoices`} />
        <StatCard label="Overdue" value={overdue.length} icon="warning" tone="red" sub={money(overdue.reduce((s, i) => s + i.amount - i.paid, 0))} href="/invoices" />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Invoiced vs collected"
          description={`${exportDefaults.currency} per month`}
          ranges={[
            { value: '6m', label: '6M' },
            { value: '12m', label: '12M' },
          ]}
          range={range}
          onRangeChange={setRange}
          data={shown}
          columns={[
            { header: 'Month', value: (r) => r.month },
            { header: 'Invoiced', value: (r) => r.invoiced, format: 'money', total: true },
            { header: 'Collected', value: (r) => r.collected, format: 'money', total: true },
          ]}
          exportOptions={{ ...exportDefaults, filename: 'invoiced-vs-collected', title: 'Invoiced vs collected', subtitle: range === '6m' ? 'Last 6 months' : 'Last 12 months' }}
        >
          <AreaChart
            data={shown}
            x="month"
            series={[
              { key: 'invoiced', label: 'Invoiced' },
              { key: 'collected', label: 'Collected' },
            ]}
            valueFormat={(n) => compactMoney(n).replace(/^\w+ /, '')}
            height={280}
          />
        </ChartCard>
        <ChartCard title="Revenue by department" description="All time, excluding cancelled">
          <DonutChart data={depts} valueFormat={(n) => compactMoney(n).replace(/^\w+ /, '')} height={180} />
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Section title="Overdue invoices" description="Oldest first" className="xl:col-span-2" action={<Button size="sm" variant="ghost" href="/invoices">View all</Button>} flush>
          <ul className="divide-y divide-line">
            {overdue.slice(0, 5).map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                <KLink href={`/invoices/${i.id}`} className="w-28 font-semibold text-primary-ink hover:underline">{i.number}</KLink>
                <span className="min-w-0 flex-1 truncate">{i.customer}</span>
                <span className="text-muted">Due {date(i.due)}</span>
                <span className="w-32 text-right font-semibold tabular-nums">{money(i.amount - i.paid)}</span>
                <StatusBadge status={i.status} />
              </li>
            ))}
            {!overdue.length && <li className="px-5 py-8 text-center text-sm text-muted">Nothing overdue. Nice.</li>}
          </ul>
        </Section>
        <Section title="Recent activity">
          <Timeline items={activity} />
        </Section>
      </div>

      <Section title="Top customers" description="By invoiced value">
        <BarList items={customers.map(([label, value]) => ({ label, value }))} valueFormat={(n) => compactMoney(n)} />
      </Section>
    </Page>
  )
}


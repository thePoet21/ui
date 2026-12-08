import { useMemo, useState } from 'react'
import { BarChart, ChartCard, ExportMenu, Field, LineChart, PageHeader, Screen, SelectMenu, StatCard, StatGrid, fmt } from '@thepoet21/native'
import { byDepartment, compactMoney, departments, exportDefaults, monthlySeries, useInvoices } from '../../src/shared'

const short = (n: number) => compactMoney(n).replace(/^\w+ /, '')

export default function Reports() {
  const all = useInvoices()
  const [dept, setDept] = useState<string | null>(null)
  const [period, setPeriod] = useState<string | null>('12')
  const list = useMemo(() => all.filter((i) => !dept || i.department === dept), [all, dept])
  const months = useMemo(() => monthlySeries(list).slice(-Number(period ?? 12)), [list, period])
  const invoiced = months.reduce((s, m) => s + m.invoiced, 0)
  const collected = months.reduce((s, m) => s + m.collected, 0)
  const rate = invoiced ? collected / invoiced : 0
  const subtitle = `${dept ?? 'All departments'} · last ${period} months`

  return (
    <Screen>
      <PageHeader
        icon="chart-bar"
        title="Reports"
        subtitle="Collections and departmental performance."
        actions={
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
        }
      />
      <Field label="Department">
        <SelectMenu value={dept} onChange={setDept} clearable placeholder="All departments" options={departments.map((d) => ({ value: d, label: d }))} />
      </Field>
      <Field label="Period">
        <SelectMenu value={period} onChange={setPeriod} options={[{ value: '3', label: 'Last 3 months' }, { value: '6', label: 'Last 6 months' }, { value: '12', label: 'Last 12 months' }]} />
      </Field>
      <StatGrid>
        <StatCard label="Invoiced" value={compactMoney(invoiced)} sub={subtitle} />
        <StatCard label="Collected" value={compactMoney(collected)} tone="green" />
        <StatCard label="Collection rate" value={fmt.percent(rate)} tone={rate >= 0.8 ? 'green' : rate >= 0.6 ? 'amber' : 'red'} sub="Target 80%" />
      </StatGrid>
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
        <BarChart data={months} x="month" series={[{ key: 'invoiced', label: 'Invoiced' }, { key: 'collected', label: 'Collected' }]} valueFormat={short} />
      </ChartCard>
      <ChartCard title="Collection rate" description="Share of invoiced value collected">
        <LineChart data={months.map((m) => ({ month: m.month, rate: m.invoiced ? Math.round((m.collected / m.invoiced) * 100) : 0 }))} x="month" series={[{ key: 'rate', label: 'Rate' }]} valueFormat={(n) => `${n}%`} />
      </ChartCard>
      <ChartCard title="Revenue by department">
        <BarChart data={byDepartment(all)} x="label" series={[{ key: 'value', label: 'Revenue' }]} valueFormat={short} />
      </ChartCard>
    </Screen>
  )
}

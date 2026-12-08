import { useMemo, useState } from 'react'
import { router } from 'expo-router'
import { View } from 'react-native'
import { AreaChart, BarList, Button, ChartCard, DonutChart, ListItem, PageHeader, Screen, Section, StatCard, StatGrid, StatusBadge, Text, Timeline } from '@thepoet21/native'
import { activity, byDepartment, compactMoney, date, exportDefaults, money, monthlySeries, useInvoices } from '../../src/shared'

const short = (n: number) => compactMoney(n).replace(/^\w+ /, '')

export default function Dashboard() {
  const list = useInvoices()
  const [range, setRange] = useState('6m')
  const [refreshing, setRefreshing] = useState(false)
  const months = useMemo(() => monthlySeries(list), [list])
  const shown = range === '6m' ? months.slice(-6) : months
  const live = list.filter((i) => i.status !== 'cancelled' && i.status !== 'draft')
  const outstanding = live.reduce((s, i) => s + i.amount - i.paid, 0)
  const overdue = list.filter((i) => i.status === 'overdue')
  const cur = months.at(-1)!
  const prev = months.at(-2)!
  const delta = (a: number, b: number) => (b ? (a - b) / b : 0)
  const top = useMemo(() => {
    const m = new Map<string, number>()
    live.forEach((i) => m.set(i.customer, (m.get(i.customer) ?? 0) + i.amount))
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [live])

  return (
    <Screen refreshing={refreshing} onRefresh={() => (setRefreshing(true), setTimeout(() => setRefreshing(false), 800))}>
      <PageHeader
        icon="dashboard"
        title="Good morning"
        subtitle="How invoicing and collections are tracking this month."
        actions={
          <>
            <Button icon="plus" onPress={() => router.push('/invoice/new')}>New invoice</Button>
            <Button variant="outline" onPress={() => router.push('/reports')}>Reports</Button>
          </>
        }
      />

      <StatGrid>
        <StatCard label="Invoiced" value={compactMoney(cur.invoiced)} icon="invoice" delta={delta(cur.invoiced, prev.invoiced)} trend={months.map((m) => m.invoiced)} />
        <StatCard label="Collected" value={compactMoney(cur.collected)} icon="cash" tone="green" delta={delta(cur.collected, prev.collected)} trend={months.map((m) => m.collected)} />
        <StatCard label="Outstanding" value={compactMoney(outstanding)} icon="wallet" tone="amber" sub={`${live.filter((i) => i.paid < i.amount).length} open invoices`} />
        <StatCard label="Overdue" value={overdue.length} icon="warning" tone="red" sub={money(overdue.reduce((s, i) => s + i.amount - i.paid, 0))} onPress={() => router.push('/invoices')} />
      </StatGrid>

      <ChartCard
        title="Invoiced vs collected"
        description={`${exportDefaults.currency} per month · tap a point`}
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
        exportOptions={{ ...exportDefaults, filename: 'invoiced-vs-collected', title: 'Invoiced vs collected' }}
      >
        <AreaChart data={shown} x="month" series={[{ key: 'invoiced', label: 'Invoiced' }, { key: 'collected', label: 'Collected' }]} valueFormat={short} />
      </ChartCard>

      <ChartCard title="Revenue by department" description="All time">
        <DonutChart data={byDepartment(list)} valueFormat={short} size={160} />
      </ChartCard>

      <Section title="Overdue" description="Oldest first" flush action={<Button size="sm" variant="ghost" onPress={() => router.push('/invoices')}>View all</Button>}>
        {overdue.slice(0, 4).map((i, idx) => (
          <View key={i.id} style={idx ? { borderTopWidth: 1, borderTopColor: 'rgba(127,127,127,0.15)' } : undefined}>
            <ListItem
              title={i.customer}
              subtitle={`${i.number} · due ${date(i.due)}`}
              trailing={
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Text weight="semibold" numeric>{money(i.amount - i.paid)}</Text>
                  <StatusBadge status={i.status} />
                </View>
              }
              onPress={() => router.push(`/invoice/${i.id}`)}
            />
          </View>
        ))}
        {!overdue.length && <Text tone="muted" align="center" style={{ padding: 20 }}>Nothing overdue.</Text>}
      </Section>

      <Section title="Top customers">
        <BarList items={top.map(([label, value]) => ({ label, value }))} valueFormat={short} />
      </Section>

      <Section title="Recent activity">
        <Timeline items={activity} />
      </Section>
    </Screen>
  )
}

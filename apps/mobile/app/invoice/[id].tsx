import { Stack } from 'expo-router/stack'
import { router, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'
import { Alert, Button, DescriptionList, EmptyState, IconButton, Menu, PageHeader, Progress, Screen, Section, Steps, Text, Timeline, confirm, toast, useDocumentPdf } from '@thepoet21/native'
import { date, exportDefaults, invoiceStore, money, system, useInvoices } from '../../src/shared'

export default function InvoiceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  useInvoices()
  const inv = invoiceStore.get(String(id))
  const pdf = useDocumentPdf()

  if (!inv) return <Screen><EmptyState title="Invoice not found" description="It may have been deleted." action={<Button variant="outline" onPress={() => router.back()}>Back</Button>} /></Screen>

  const items = [
    { description: `${inv.department} services — phase 1`, qty: 1, rate: Math.round(inv.amount * 0.55) },
    { description: 'Materials and consumables', qty: 4, rate: Math.round((inv.amount * 0.3) / 4) },
    { description: 'Transport and logistics', qty: 1, rate: 0 },
  ]
  items[2].rate = inv.amount - items[0].rate - items[1].qty * items[1].rate
  const balance = inv.amount - inv.paid
  const step = inv.status === 'draft' ? 0 : inv.status === 'paid' ? 3 : inv.paid > 0 ? 2 : 1

  const download = () =>
    pdf({
      filename: inv.number,
      docType: 'Invoice',
      reference: inv.number,
      from: { name: system.organisation, lines: ['P.O. Box 123, Lilongwe, Malawi', 'accounts@example.com'] },
      to: { label: 'Bill to', name: inv.customer, lines: [`${inv.department} department`] },
      meta: [
        { label: 'Issue date', value: date(inv.issued) },
        { label: 'Due date', value: date(inv.due) },
        { label: 'Status', value: inv.status.replace('_', ' ').toUpperCase() },
      ],
      items: {
        rows: items,
        columns: [
          { header: 'Description', value: (r) => r.description },
          { header: 'Qty', value: (r) => r.qty, format: 'integer' },
          { header: 'Rate', value: (r) => r.rate, format: 'money' },
          { header: 'Amount', value: (r) => r.qty * r.rate, format: 'money' },
        ],
      },
      totals: [
        { label: 'Subtotal', value: money(inv.amount) },
        { label: 'Paid', value: money(inv.paid) },
        { label: 'Balance due', value: money(balance), strong: true },
      ],
      notes: inv.notes || 'Payment within 30 days by bank transfer.',
      signatures: ['Prepared by', 'Approved by'],
      stamp: inv.status === 'paid' ? 'Paid' : inv.status === 'draft' ? 'Draft' : undefined,
      ...exportDefaults,
    })

  const remove = async () => {
    if (!(await confirm({ tone: 'danger', title: `Delete ${inv.number}?`, message: 'This cannot be undone.' }))) return
    invoiceStore.remove([inv.id])
    toast.success(`${inv.number} deleted`)
    router.back()
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: inv.number,
          headerRight: () => (
            <Menu
              trigger={<IconButton icon="more" label="More actions" />}
              items={[
                { label: 'Download PDF', icon: 'file-pdf', onSelect: download },
                { label: 'Mark as paid', icon: 'success', disabled: inv.status === 'paid', onSelect: () => (invoiceStore.update(inv.id, { status: 'paid', paid: inv.amount }), toast.success('Marked as paid')) },
                'divider',
                { label: 'Delete', icon: 'trash', danger: true, onSelect: remove },
              ]}
            />
          ),
        }}
      />
      <PageHeader icon="invoice" title={inv.number} subtitle={`${inv.customer} · issued ${date(inv.issued)}`} status={inv.status} actions={<Button variant="outline" icon="file-pdf" onPress={download}>Download PDF</Button>} />
      {inv.status === 'overdue' && <Alert tone="danger" title="This invoice is overdue" action={<Button size="sm" variant="outline" onPress={() => toast.info('Reminder sent')}>Send reminder</Button>}>{`${money(balance)} was due on ${date(inv.due)}.`}</Alert>}
      <Section>
        <Steps current={step} steps={[{ label: 'Drafted' }, { label: 'Sent' }, { label: 'Part paid' }, { label: 'Settled' }]} />
      </Section>
      <Section title="Payment">
        <Text variant="overline" tone="muted">Balance due</Text>
        <Text variant="display" numeric style={{ marginTop: 2 }}>{money(balance)}</Text>
        <View style={{ marginTop: 12 }}>
          <Progress value={inv.paid} max={inv.amount} label="Collected" showValue tone="success" />
        </View>
      </Section>
      <Section title="Details">
        <DescriptionList items={[{ label: 'Customer', value: inv.customer }, { label: 'Department', value: inv.department }, { label: 'Issue date', value: date(inv.issued) }, { label: 'Due date', value: date(inv.due) }]} />
      </Section>
      <Section title="Line items" flush>
        {items.map((it, i) => (
          <View key={it.description} style={{ flexDirection: 'row', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: 'rgba(127,127,127,0.15)' }}>
            <View style={{ flex: 1 }}>
              <Text variant="label">{it.description}</Text>
              <Text variant="caption" tone="muted">{`${it.qty} × ${money(it.rate)}`}</Text>
            </View>
            <Text weight="semibold" numeric>{money(it.qty * it.rate)}</Text>
          </View>
        ))}
      </Section>
      <Section title="History">
        <Timeline items={[...(inv.status === 'paid' ? [{ title: 'Payment received', time: 'Recently', tone: 'success' as const }] : []), { title: 'Invoice created', time: date(inv.issued), tone: 'neutral' as const }]} />
      </Section>
    </Screen>
  )
}

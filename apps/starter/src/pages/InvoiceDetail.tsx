import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Button,
  DescriptionList,
  EmptyState,
  Menu,
  Page,
  PageHeader,
  Progress,
  Section,
  Steps,
  Timeline,
  confirm,
  exportDocumentPdf,
  toast,
  icons,
} from '@thepoet21/ui'
import { invoiceStore, useInvoices } from '../data/mock'
import { date, exportDefaults, money } from '../lib/money'
import { system } from '../system.config'
import { EditInvoiceDrawer } from './InvoiceForm'

export function InvoiceDetailPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  useInvoices() // re-render on store changes
  const inv = invoiceStore.get(id)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!inv)
    return (
      <EmptyState
        title="Invoice not found"
        description="It may have been deleted."
        action={
          <Button href="/invoices" variant="outline">
            Back to invoices
          </Button>
        }
      />
    )

  // Demo line items derived from the total.
  const items = [
    { description: `${inv.department} services — phase 1`, qty: 1, rate: Math.round(inv.amount * 0.55) },
    { description: 'Materials and consumables', qty: 4, rate: Math.round((inv.amount * 0.3) / 4) },
    { description: 'Transport and logistics', qty: 1, rate: 0 },
  ]
  items[2].rate = inv.amount - items[0].rate - items[1].qty * items[1].rate
  const balance = inv.amount - inv.paid
  const step = inv.status === 'draft' ? 0 : inv.status === 'paid' ? 3 : inv.paid > 0 ? 2 : 1

  const downloadPdf = async () => {
    setBusy(true)
    try {
      await exportDocumentPdf({
        filename: inv.number,
        docType: 'Invoice',
        reference: inv.number,
        from: { name: system.organisation, lines: ['P.O. Box 123, Lilongwe, Malawi', 'accounts@example.com · +265 1 000 000'] },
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
        notes: inv.notes || 'Payment within 30 days by bank transfer. Quote the invoice number as reference.',
        signatures: ['Prepared by', 'Approved by'],
        stamp: inv.status === 'paid' ? 'Paid' : inv.status === 'draft' ? 'Draft' : inv.status === 'cancelled' ? 'Cancelled' : undefined,
        ...exportDefaults,
      })
    } catch (e) {
      toast.error({ title: 'Could not create PDF', description: e instanceof Error ? e.message : String(e) })
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!(await confirm({ tone: 'danger', title: `Delete ${inv.number}?`, message: 'This cannot be undone.' }))) return
    invoiceStore.remove([inv.id])
    toast.success(`${inv.number} deleted`)
    navigate('/invoices')
  }

  return (
    <Page>
      <PageHeader
        icon="invoice"
        title={inv.number}
        subtitle={`${inv.customer} · issued ${date(inv.issued)}`}
        status={inv.status}
        back={{ href: '/invoices', label: 'Invoices' }}
      >
        <Button variant="outline" icon="file-pdf" loading={busy} onClick={downloadPdf}>
          Download PDF
        </Button>
        {inv.status !== 'paid' && inv.status !== 'cancelled' && (
          <Button
            icon="success"
            onClick={() => {
              invoiceStore.update(inv.id, { status: 'paid', paid: inv.amount })
              toast.success('Marked as paid')
            }}
          >
            Mark paid
          </Button>
        )}
        <Menu
          trigger={<Button variant="outline" icon={icons.MoreH} aria-label="More actions" />}
          items={[
            { label: 'Edit invoice', icon: 'edit', onSelect: () => setEditing(true) },
            { label: 'Print', icon: 'print', onSelect: () => window.print() },
            'divider',
            { label: 'Delete', icon: 'trash', danger: true, onSelect: remove },
          ]}
        />
      </PageHeader>

      {inv.status === 'overdue' && (
        <Alert tone="danger" title="This invoice is overdue" action={<Button size="sm" variant="outline" onClick={() => toast.info('Reminder sent to customer')}>Send reminder</Button>}>
          {money(balance)} was due on {date(inv.due)}.
        </Alert>
      )}

      <Section>
        <Steps current={step} steps={[{ label: 'Drafted' }, { label: 'Sent' }, { label: 'Part paid' }, { label: 'Settled' }]} />
      </Section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Details">
            <DescriptionList
              items={[
                { label: 'Customer', value: inv.customer },
                { label: 'Department', value: inv.department },
                { label: 'Issue date', value: date(inv.issued) },
                { label: 'Due date', value: date(inv.due) },
                { label: 'Notes', value: inv.notes || undefined, full: true },
              ]}
            />
          </Section>
          <Section title="Line items" flush>
            <table className="w-full text-sm">
              <thead className="bg-subtle/60 text-left text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">Description</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Qty</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Rate</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it.description} className="border-t border-line">
                    <td className="px-5 py-3">{it.description}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{it.qty}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{money(it.rate)}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums">{money(it.qty * it.rate)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-line bg-subtle/40">
                  <td colSpan={3} className="px-5 py-3 text-right font-semibold">Total</td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums">{money(inv.amount)}</td>
                </tr>
              </tfoot>
            </table>
          </Section>
        </div>
        <div className="space-y-6">
          <Section title="Payment">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Balance due</p>
            <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{money(balance)}</p>
            <Progress className="mt-4" value={inv.paid} max={inv.amount} label="Collected" showValue tone="success" />
          </Section>
          <Section title="History">
            <Timeline
              items={[
                ...(inv.status === 'paid' ? [{ title: 'Payment received', time: 'Recently', tone: 'success' as const }] : []),
                ...(inv.status !== 'draft' ? [{ title: 'Sent to customer', time: date(inv.issued), tone: 'primary' as const }] : []),
                { title: 'Invoice created', time: date(inv.issued), tone: 'neutral' as const },
              ]}
            />
          </Section>
        </div>
      </div>

      <EditInvoiceDrawer invoice={editing ? inv : null} onClose={() => setEditing(false)} />
    </Page>
  )
}

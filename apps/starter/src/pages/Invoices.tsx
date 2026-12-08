import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button, DataTable, DateRangePicker, Page, PageHeader, SelectMenu, StatusBadge, type DateRange, Tabs, confirm, statusMeta, toast, type Column } from '@thepoet21/ui'
import { departments, invoiceStore, useInvoices, type Invoice } from '../data/mock'
import { date, exportDefaults, money } from '../lib/money'
import { CreateInvoiceModal, EditInvoiceDrawer } from './InvoiceForm'

type Tab = 'all' | 'open' | 'overdue' | 'paid' | 'draft'

export function InvoicesPage() {
  const list = useInvoices()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<Tab>('all')
  const [dept, setDept] = useState<string | null>(null)
  const [issued, setIssued] = useState<DateRange | null>(null)
  const [editing, setEditing] = useState<Invoice | null>(null)
  const creating = params.get('new') === '1'

  const filtered = useMemo(
    () =>
      list.filter((i) => {
        if (dept && i.department !== dept) return false
        if (issued && (i.issued < issued.from || i.issued > issued.to)) return false
        if (tab === 'open') return i.status === 'sent' || i.status === 'partially_paid'
        if (tab === 'overdue') return i.status === 'overdue'
        if (tab === 'paid') return i.status === 'paid'
        if (tab === 'draft') return i.status === 'draft'
        return true
      }),
    [list, tab, dept, issued],
  )

  const count = (fn: (i: Invoice) => boolean) => list.filter(fn).length

  const markPaid = (rows: Invoice[]) => {
    rows.forEach((r) => invoiceStore.update(r.id, { status: 'paid', paid: r.amount }))
    toast.success(rows.length === 1 ? `${rows[0].number} marked as paid` : `${rows.length} invoices marked as paid`)
  }
  const remove = async (rows: Invoice[], clear?: () => void) => {
    const ok = await confirm({
      tone: 'danger',
      title: rows.length === 1 ? `Delete ${rows[0].number}?` : `Delete ${rows.length} invoices?`,
      message: 'This removes the invoice and its payment history. It cannot be undone.',
      typeToConfirm: rows.length > 3 ? 'DELETE' : undefined,
      onConfirm: () => new Promise((r) => setTimeout(r, 400)),
    })
    if (!ok) return
    invoiceStore.remove(rows.map((r) => r.id))
    clear?.()
    toast.success({ title: 'Deleted', description: rows.length === 1 ? rows[0].number : `${rows.length} invoices` })
  }

  const columns: Column<Invoice>[] = [
    { key: 'number', header: 'Invoice', sortable: true, cell: (r) => <span className="font-semibold text-primary-ink">{r.number}</span> },
    { key: 'customer', header: 'Customer', sortable: true, cell: (r) => <span className="font-medium">{r.customer}</span> },
    { key: 'department', header: 'Department', sortable: true, hideBelow: 'lg' },
    { key: 'issued', header: 'Issued', sortable: true, hideBelow: 'md', cell: (r) => date(r.issued), export: { format: 'date' } },
    { key: 'due', header: 'Due', sortable: true, cell: (r) => <span className={r.status === 'overdue' ? 'font-medium text-danger-ink' : ''}>{date(r.due)}</span>, export: { format: 'date' } },
    { key: 'amount', header: 'Amount', sortable: true, align: 'right', cell: (r) => money(r.amount), export: { format: 'money', total: true } },
    { key: 'balance', header: 'Balance', sortable: true, align: 'right', accessor: (r) => r.amount - r.paid, cell: (r) => money(r.amount - r.paid), export: { format: 'money', total: true }, defaultHidden: false },
    { key: 'status', header: 'Status', sortable: true, cell: (r) => <StatusBadge status={r.status} />, export: { value: (r) => statusMeta(r.status).label } },
  ]

  const tabLabel = { all: 'All invoices', open: 'Open invoices', overdue: 'Overdue invoices', paid: 'Paid invoices', draft: 'Draft invoices' }[tab]

  return (
    <Page>
      <PageHeader icon="invoice" title="Invoices" subtitle={`${list.length} invoices · ${count((i) => i.status === 'overdue')} overdue`}>
        <Button icon="plus" onClick={() => setParams({ new: '1' })}>
          New invoice
        </Button>
      </PageHeader>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: 'all', label: 'All', count: list.length },
          { value: 'open', label: 'Open', count: count((i) => i.status === 'sent' || i.status === 'partially_paid') },
          { value: 'overdue', label: 'Overdue', count: count((i) => i.status === 'overdue') },
          { value: 'paid', label: 'Paid', count: count((i) => i.status === 'paid') },
          { value: 'draft', label: 'Drafts', count: count((i) => i.status === 'draft') },
        ]}
      />

      <DataTable
        data={filtered}
        columns={columns}
        rowKey={(r) => r.id}
        searchPlaceholder="Search invoice, customer…"
        defaultSort={{ key: 'issued', dir: 'desc' }}
        selectable
        onRowClick={(r) => navigate(`/invoices/${r.id}`)}
        toolbar={
          <>
            <SelectMenu value={dept} onChange={setDept} clearable placeholder="All departments" className="w-48" options={departments.map((d) => ({ value: d, label: d }))} />
            <DateRangePicker value={issued} onChange={setIssued} placeholder="Issued: any date" className="w-full sm:w-auto sm:min-w-56" />
          </>
        }
        bulkActions={(rows, clear) => (
          <>
            <Button size="sm" variant="outline" icon="success" onClick={() => (markPaid(rows), clear())}>
              Mark paid
            </Button>
            <Button size="sm" variant="danger" icon="trash" onClick={() => remove(rows, clear)}>
              Delete
            </Button>
          </>
        )}
        rowActions={(r) => [
          { label: 'View', icon: 'eye', href: `/invoices/${r.id}` },
          { label: 'Edit', icon: 'edit', onSelect: () => setEditing(r) },
          { label: 'Mark as paid', icon: 'success', onSelect: () => markPaid([r]), disabled: r.status === 'paid' || r.status === 'cancelled' },
          'divider',
          { label: 'Delete', icon: 'trash', danger: true, onSelect: () => remove([r]) },
        ]}
        exportable={{
          ...exportDefaults,
          filename: `invoices-${tab}`,
          title: tabLabel,
          subtitle: [dept ? `Department: ${dept}` : 'All departments', issued ? `Issued ${date(issued.from)} – ${date(issued.to)}` : null].filter(Boolean).join(' · '),
          sheetName: 'Invoices',
        }}
      />

      <CreateInvoiceModal open={creating} onClose={() => setParams({})} />
      <EditInvoiceDrawer invoice={editing} onClose={() => setEditing(null)} />
    </Page>
  )
}

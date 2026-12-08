import { useMemo, useState } from 'react'
import { router } from 'expo-router'
import { Button, Chips, DataTable, DateRangePicker, PageHeader, Screen, SelectMenu, StatusBadge, Text, confirm, statusMeta, toast, type Column, type DateRange } from '@thepoet21/native'
import { date, departments, exportDefaults, invoiceStore, money, useInvoices, type Invoice } from '../../src/shared'

type Filter = 'open' | 'overdue' | 'paid' | 'draft'

export default function Invoices() {
  const list = useInvoices()
  const [filter, setFilter] = useState<Filter | null>(null)
  const [dept, setDept] = useState<string | null>(null)
  const [issued, setIssued] = useState<DateRange | null>(null)

  const rows = useMemo(
    () =>
      list.filter((i) => {
        if (dept && i.department !== dept) return false
        if (issued && (i.issued < issued.from || i.issued > issued.to)) return false
        if (filter === 'open') return i.status === 'sent' || i.status === 'partially_paid'
        if (filter) return i.status === filter
        return true
      }),
    [list, filter, dept, issued],
  )
  const count = (fn: (i: Invoice) => boolean) => list.filter(fn).length

  const markPaid = (items: Invoice[]) => {
    items.forEach((r) => invoiceStore.update(r.id, { status: 'paid', paid: r.amount }))
    toast.success(items.length === 1 ? `${items[0].number} marked as paid` : `${items.length} invoices marked as paid`)
  }
  const remove = async (items: Invoice[], clear?: () => void) => {
    const ok = await confirm({ tone: 'danger', title: items.length === 1 ? `Delete ${items[0].number}?` : `Delete ${items.length} invoices?`, message: 'This cannot be undone.', typeToConfirm: items.length > 3 ? 'DELETE' : undefined })
    if (!ok) return
    invoiceStore.remove(items.map((r) => r.id))
    clear?.()
    toast.success('Deleted')
  }

  const columns: Column<Invoice>[] = [
    { key: 'customer', header: 'Customer', sortable: true, card: 'title', width: 200 },
    { key: 'number', header: 'Invoice', sortable: true, card: 'subtitle', width: 120, cell: (r) => <Text variant="caption" tone="primary" weight="semibold">{r.number}</Text> },
    { key: 'status', header: 'Status', card: 'badge', width: 140, cell: (r) => <StatusBadge status={r.status} />, export: { value: (r) => statusMeta(r.status).label } },
    { key: 'due', header: 'Due', sortable: true, width: 120, format: 'date', cell: (r) => <Text tone={r.status === 'overdue' ? 'danger' : 'default'}>{date(r.due)}</Text> },
    { key: 'balance', header: 'Balance', sortable: true, align: 'right', width: 140, accessor: (r) => r.amount - r.paid, cell: (r) => <Text weight="semibold" numeric>{money(r.amount - r.paid)}</Text>, export: { format: 'money', total: true } },
    { key: 'amount', header: 'Amount', sortable: true, align: 'right', width: 140, card: 'hidden', format: 'money', export: { format: 'money', total: true } },
    { key: 'department', header: 'Department', sortable: true, width: 140 },
    { key: 'issued', header: 'Issued', sortable: true, width: 120, format: 'date', defaultHidden: true },
  ]

  return (
    <Screen>
      <PageHeader icon="invoice" title="Invoices" subtitle={`${list.length} invoices · ${count((i) => i.status === 'overdue')} overdue`} actions={<Button icon="plus" onPress={() => router.push('/invoice/new')}>New invoice</Button>} />
      <DataTable
        data={rows}
        columns={columns}
        rowKey={(r) => r.id}
        pageSize={15}
        defaultSort={{ key: 'due', dir: 'desc' }}
        searchPlaceholder="Search invoice, customer…"
        currency={exportDefaults.currency}
        locale={exportDefaults.locale}
        selectable
        onRowPress={(r) => router.push(`/invoice/${r.id}`)}
        toolbar={
          <>
            <Chips
              value={filter}
              onChange={(v) => setFilter(v as Filter | null)}
              options={[
                { value: 'open', label: 'Open', count: count((i) => i.status === 'sent' || i.status === 'partially_paid') },
                { value: 'overdue', label: 'Overdue', count: count((i) => i.status === 'overdue') },
                { value: 'paid', label: 'Paid', count: count((i) => i.status === 'paid') },
                { value: 'draft', label: 'Drafts', count: count((i) => i.status === 'draft') },
              ]}
            />
            <SelectMenu value={dept} onChange={setDept} clearable placeholder="All departments" title="Department" options={departments.map((d) => ({ value: d, label: d }))} />
            <DateRangePicker value={issued} onChange={setIssued} placeholder="Issued: any date" title="Issue date" />
          </>
        }
        bulkActions={(sel, clear) => (
          <>
            <Button size="sm" variant="outline" icon="success" onPress={() => (markPaid(sel), clear())}>Mark paid</Button>
            <Button size="sm" variant="danger" icon="trash" onPress={() => remove(sel, clear)}>Delete</Button>
          </>
        )}
        rowActions={(r) => [
          { label: 'View', icon: 'eye', onSelect: () => router.push(`/invoice/${r.id}`) },
          { label: 'Mark as paid', icon: 'success', onSelect: () => markPaid([r]), disabled: r.status === 'paid' || r.status === 'cancelled' },
          { label: 'Move to department', icon: 'building', items: departments.map((d) => ({ label: d, onSelect: () => (invoiceStore.update(r.id, { department: d }), toast.success(`Moved to ${d}`)) })) },
          'divider',
          { label: 'Delete', icon: 'trash', danger: true, onSelect: () => remove([r]) },
        ]}
        exportable={{ ...exportDefaults, filename: 'invoices', title: 'Invoices', subtitle: [dept ?? 'All departments', filter ? `Status: ${filter}` : null].filter(Boolean).join(' · '), sheetName: 'Invoices' }}
      />
    </Screen>
  )
}

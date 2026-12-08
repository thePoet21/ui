import { useState } from 'react'
import { Avatar, Card, DataTable, Page, PageHeader, StatusBadge, Tabs, type Column, Icon } from '@thepoet21/ui'
import { useCustomers, type Customer } from '../data/mock'
import { exportDefaults, money } from '../lib/money'

export function CustomersPage() {
  const customers = useCustomers()
  const [view, setView] = useState<'table' | 'cards'>('table')

  const columns: Column<Customer>[] = [
    {
      key: 'name',
      header: 'Customer',
      sortable: true,
      cell: (c) => (
        <span className="flex items-center gap-3">
          <Avatar name={c.name} size="sm" />
          <span>
            <span className="block font-medium">{c.name}</span>
            <span className="block text-xs text-muted">{c.email}</span>
          </span>
        </span>
      ),
    },
    { key: 'contact', header: 'Contact', sortable: true, hideBelow: 'md' },
    { key: 'district', header: 'District', sortable: true, hideBelow: 'lg' },
    { key: 'email', header: 'Email', defaultHidden: true },
    { key: 'invoices', header: 'Invoices', sortable: true, align: 'right', export: { format: 'integer', total: true } },
    { key: 'balance', header: 'Balance', sortable: true, align: 'right', cell: (c) => money(c.balance), export: { format: 'money', total: true } },
    { key: 'status', header: 'Status', cell: (c) => <StatusBadge status={c.status} /> },
  ]

  return (
    <Page>
      <PageHeader icon="users" title="Customers" subtitle={`${customers.length} accounts`}>
        <Tabs
          variant="segmented"
          value={view}
          onChange={setView}
          items={[
            { value: 'table', label: 'Table', icon: 'list' },
            { value: 'cards', label: 'Cards', icon: 'grid' },
          ]}
          className="bg-white/15 [&_[aria-selected=false]]:text-white/80"
        />
      </PageHeader>

      {view === 'table' ? (
        <DataTable
          data={customers}
          columns={columns}
          rowKey={(c) => c.id}
          defaultSort={{ key: 'balance', dir: 'desc' }}
          exportable={{ ...exportDefaults, filename: 'customers', title: 'Customer balances', sheetName: 'Customers' }}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {customers.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-start gap-3">
                <Avatar name={c.name} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display font-semibold">{c.name}</p>
                  <p className="text-sm text-muted">{c.contact}</p>
                </div>
                <StatusBadge status={c.status} />
              </div>
              <div className="mt-4 space-y-1.5 text-sm text-muted">
                <p className="flex items-center gap-2"><Icon name="mail" className="size-4" />{c.email}</p>
                <p className="flex items-center gap-2"><Icon name="pin" className="size-4" />{c.district}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
                <span className="text-muted">{c.invoices} invoices</span>
                <span className="font-semibold tabular-nums">{money(c.balance)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Page>
  )
}

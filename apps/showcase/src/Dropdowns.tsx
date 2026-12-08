import { useState } from 'react'
import {
  Button,
  Card,
  Combobox,
  DatePicker,
  DateRangePicker,
  Field,
  FormGrid,
  Menu,
  Select,
  SelectMenu,
  fmt,
  toast,
  type DateRange,
} from '@thepoet21/ui'

/** Every dropdown in the pack, side by side. */
export function Dropdowns() {
  const [status, setStatus] = useState<string | null>('pending')
  const [priority, setPriority] = useState<string | null>(null)
  const [branches, setBranches] = useState<string[]>(['lilongwe'])
  const [customer, setCustomer] = useState<string | null>(null)
  const [date, setDate] = useState<string | null>('2026-11-17')
  const [dob, setDob] = useState<string | null>(null)
  const [range, setRange] = useState<DateRange | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  const [compact, setCompact] = useState(true)
  const [sort, setSort] = useState('newest')
  const [view, setView] = useState('table')

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card className="space-y-4 p-5">
        <h3 className="font-display font-semibold">Selects</h3>
        <FormGrid>
          <Field label="Status" hint="SelectMenu — styled, no search, type a letter to jump">
            <SelectMenu
              value={status}
              onChange={setStatus}
              options={[
                { value: 'draft', label: 'Draft', icon: 'edit' },
                { value: 'pending', label: 'Pending review', icon: 'pending' },
                { value: 'approved', label: 'Approved', icon: 'success' },
                { value: 'rejected', label: 'Rejected', icon: 'error' },
              ]}
            />
          </Field>
          <Field label="Priority" hint="With descriptions and clear">
            <SelectMenu
              value={priority}
              onChange={setPriority}
              clearable
              placeholder="Any priority"
              options={[
                { value: 'low', label: 'Low', description: 'Handle this week' },
                { value: 'normal', label: 'Normal', description: 'Within 48 hours' },
                { value: 'urgent', label: 'Urgent', description: 'Same day' },
              ]}
            />
          </Field>
          <Field label="Branches" hint="SelectMenu, multiple">
            <SelectMenu
              multiple
              value={branches}
              onChange={setBranches}
              options={['Lilongwe', 'Blantyre', 'Mzuzu', 'Zomba'].map((b) => ({ value: b.toLowerCase(), label: b, icon: 'building' }))}
            />
          </Field>
          <Field label="Customer" hint="Combobox — searchable, can add new">
            <Combobox
              value={customer}
              onChange={setCustomer}
              onCreate={(n) => (setCustomer(n), toast.success(`Added ${n}`))}
              options={['Lake Shore Lodges', 'Shire Logistics', 'Zomba Health Trust', 'Mzuzu Agro Traders', 'Salima Fisheries'].map((c) => ({ value: c, label: c }))}
            />
          </Field>
          <Field label="Native select" hint="Browser dropdown, for very short lists" className="sm:col-span-2">
            <Select options={[{ value: 'mwk', label: 'MWK' }, { value: 'usd', label: 'USD' }, { value: 'zar', label: 'ZAR' }]} />
          </Field>
        </FormGrid>
      </Card>

      <Card className="space-y-4 p-5">
        <h3 className="font-display font-semibold">Dates</h3>
        <FormGrid>
          <Field label="Due date" hint="Weekends disabled">
            <DatePicker value={date} onChange={setDate} isDisabled={(d) => d.getDay() === 0 || d.getDay() === 6} />
          </Field>
          <Field label="Date of birth" hint="Month and year jumpers">
            <DatePicker value={dob} onChange={setDob} jumpers max="2010-12-31" min="1940-01-01" placeholder="dd mmm yyyy" />
          </Field>
          <Field label="Report period" hint="Presets + two-month calendar" className="sm:col-span-2">
            <DateRangePicker value={range} onChange={setRange} />
          </Field>
        </FormGrid>
        <p className="text-sm text-muted">
          Values are ISO strings: <code className="rounded bg-subtle px-1.5 py-0.5 text-xs">{JSON.stringify({ date, range })}</code>
        </p>
      </Card>

      <Card className="space-y-4 p-5 xl:col-span-2">
        <h3 className="font-display font-semibold">Menus</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Menu
            align="start"
            trigger={<Button variant="outline" iconRight="chevron-down">Actions</Button>}
            items={[
              { label: 'Edit', icon: 'edit', hint: 'E' },
              { label: 'Duplicate', icon: 'copy' },
              {
                label: 'Move to branch',
                icon: 'building',
                items: [
                  { heading: 'Branches' },
                  ...['Lilongwe', 'Blantyre', 'Mzuzu'].map((b) => ({ label: b, onSelect: () => toast.success(`Moved to ${b}`) })),
                  'divider' as const,
                  { label: 'Head office', items: [{ label: 'Finance', onSelect: () => toast.success('Moved to Finance') }, { label: 'HR', onSelect: () => toast.success('Moved to HR') }] },
                ],
              },
              {
                label: 'Export',
                icon: 'download',
                items: [
                  { label: 'Excel workbook', icon: 'file-sheet', hint: '.xlsx', onSelect: () => toast.info('Excel export') },
                  { label: 'PDF document', icon: 'file-pdf', hint: '.pdf', onSelect: () => toast.info('PDF export') },
                ],
              },
              'divider',
              { label: 'Delete', icon: 'trash', danger: true, onSelect: () => toast.error('Deleted') },
            ]}
          />
          <Menu
            align="start"
            width="w-60"
            trigger={<Button variant="outline" icon="settings" iconRight="chevron-down">View</Button>}
            items={[
              { type: 'radio', label: 'Layout', value: view, onChange: setView, options: [{ value: 'table', label: 'Table', icon: 'table' }, { value: 'cards', label: 'Cards', icon: 'grid' }, { value: 'board', label: 'Board', icon: 'kanban' }] },
              'divider',
              { type: 'radio', label: 'Sort by', value: sort, onChange: setSort, options: [{ value: 'newest', label: 'Newest first' }, { value: 'oldest', label: 'Oldest first' }, { value: 'amount', label: 'Amount' }] },
              'divider',
              { type: 'checkbox', label: 'Show archived', checked: showArchived, onChange: setShowArchived },
              { type: 'checkbox', label: 'Compact rows', checked: compact, onChange: setCompact },
            ]}
          />
          <span className="text-sm text-muted">
            View: <b className="text-fg">{view}</b> · sort: <b className="text-fg">{sort}</b> · archived: <b className="text-fg">{String(showArchived)}</b>
            {range && <> · period: <b className="text-fg">{fmt.date(range.from)} – {fmt.date(range.to)}</b></>}
          </span>
        </div>
      </Card>
    </div>
  )
}

import { useState, type ReactNode } from 'react'
import {
  Alert,
  AreaChart,
  Avatar,
  AvatarGroup,
  Badge,
  BarChart,
  BarList,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Card,
  ChartCard,
  Checkbox,
  Combobox,
  DataTable,
  DescriptionList,
  Divider,
  DonutChart,
  Drawer,
  EmptyState,
  Field,
  FileDrop,
  FormGrid,
  IconButton,
  Input,
  Kbd,
  LineChart,
  Menu,
  Modal,
  PageHeader,
  Pagination,
  Progress,
  RadioGroup,
  Section,
  Select,
  Skeleton,
  SkeletonText,
  Spinner,
  StatCard,
  StatGrid,
  StatusBadge,
  Steps,
  Switch,
  Tabs,
  Textarea,
  Timeline,
  Tooltip,
  confirm,
  exportDocumentPdf,
  fmt,
  rules,
  toast,
  useForm,
  type Column,
} from '@thepoet21/ui'
import { IconGallery } from './IconGallery'
import { Dropdowns } from './Dropdowns'

function Block({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-4">
      <div>
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        <p className="text-sm text-muted">{description}</p>
      </div>
      {children}
    </section>
  )
}

const months = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((month, i) => ({
  month,
  orders: Math.round(420 + Math.sin(i / 1.7) * 90 + i * 22),
  returns: Math.round(60 + Math.cos(i / 2) * 18 + i * 2),
  revenue: Math.round((3.1 + Math.sin(i / 2) * 0.6 + i * 0.18) * 1_000_000),
}))

type Product = { id: number; sku: string; name: string; category: string; stock: number; price: number; status: string; updated: string }
const products: Product[] = Array.from({ length: 48 }, (_, i) => ({
  id: i + 1,
  sku: `SKU-${String(1000 + i)}`,
  name: ['Cement 50kg', 'Steel rebar 12mm', 'Roofing sheet', 'PVC pipe 4in', 'Paint 20L', 'Timber 2x4', 'Nails 3in (kg)', 'Wheelbarrow'][i % 8] + (i > 7 ? ` · lot ${Math.floor(i / 8)}` : ''),
  category: ['Building', 'Steel', 'Roofing', 'Plumbing', 'Finishing', 'Timber', 'Hardware', 'Tools'][i % 8],
  stock: (i * 37) % 250,
  price: 4500 + ((i * 7919) % 90000),
  status: ['active', 'active', 'pending', 'inactive', 'active', 'overdue'][i % 6],
  updated: new Date(Date.UTC(2026, 10, 14) - i * 86400000 * 2).toISOString(),
}))

export function Gallery() {
  const [modal, setModal] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [tab, setTab] = useState('overview')
  const [page, setPage] = useState(3)
  const [sw, setSw] = useState(true)
  const [radio, setRadio] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly')
  const [single, setSingle] = useState<string | null>('lilongwe')
  const [multi, setMulti] = useState<string[]>(['hr', 'finance'])
  const [files, setFiles] = useState<File[]>([])
  const [range, setRange] = useState('12m')

  const form = useForm({ name: '', email: '', amount: '' as number | '', notes: '' }, { name: rules.required(), email: [rules.required(), rules.email()], amount: [rules.required(), rules.min(1)] })

  const columns: Column<Product>[] = [
    { key: 'sku', header: 'SKU', sortable: true, cell: (r) => <span className="font-mono text-xs">{r.sku}</span> },
    { key: 'name', header: 'Product', sortable: true, cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'category', header: 'Category', sortable: true, hideBelow: 'md' },
    { key: 'stock', header: 'Stock', sortable: true, align: 'right', cell: (r) => <span className={r.stock < 20 ? 'font-semibold text-danger-ink' : ''}>{r.stock}</span>, export: { format: 'integer', total: true } },
    { key: 'price', header: 'Unit price', sortable: true, align: 'right', cell: (r) => fmt.money(r.price, 'MWK'), export: { format: 'money' } },
    { key: 'value', header: 'Stock value', align: 'right', accessor: (r) => r.price * r.stock, cell: (r) => fmt.money(r.price * r.stock, 'MWK'), sortable: true, export: { format: 'money', total: true }, hideBelow: 'lg' },
    { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
    { key: 'updated', header: 'Updated', sortable: true, cell: (r) => fmt.date(r.updated), defaultHidden: true, export: { format: 'date' } },
  ]

  return (
    <div className="space-y-12">
      <PageHeader icon="bag" title="thePoet21 UI" subtitle="Every component in the pack, themed live. Switch presets in the top bar." breadcrumbs={[{ label: 'Docs', href: '#' }, { label: 'Showcase' }]}>
        <Button variant="outline" icon="download" onClick={() => toast.info('Buttons in the banner use their on-brand look automatically')}>
          Outline
        </Button>
        <Button icon="plus">Primary</Button>
      </PageHeader>

      <Block id="icons" title="Icons" description="The Poet set: roles and modules for HR, finance, stock, fleet, projects, health, education, bookings, hospitality and church. Style, weight and fill follow the theme; systems add their own with registerIcons().">
        <IconGallery />
      </Block>

      <Block id="buttons" title="Buttons & badges" description="Variants, sizes, loading and icon buttons; status always carries an icon and a label.">
        <Card className="space-y-5 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="soft">Soft</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger" icon="trash">
              Danger
            </Button>
            <Button variant="success">Success</Button>
            <Button variant="link">Link</Button>
            <Button loading>Saving</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="xs">Extra small</Button>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <IconButton icon="settings" label="Settings" variant="outline" />
            <IconButton icon="edit" label="Edit" />
            <ButtonGroup>
              <Button variant="outline">Day</Button>
              <Button variant="outline">Week</Button>
              <Button variant="outline">Month</Button>
            </ButtonGroup>
          </div>
          <Divider />
          <div className="flex flex-wrap items-center gap-2">
            {['active', 'pending', 'approved', 'awaiting', 'overdue', 'draft', 'rejected', 'processing', 'paid'].map((s) => (
              <StatusBadge key={s} status={s} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary" dot>
              Primary
            </Badge>
            <Badge tone="success" variant="solid">
              Solid
            </Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge tone="warning" size="md">
              Medium
            </Badge>
            <Tooltip content="Tooltips work on hover and keyboard focus">
              <Button size="sm" variant="ghost">
                Hover me
              </Button>
            </Tooltip>
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name="Chikondi Banda" status="online" />
            <Avatar name="Thoko Phiri" size="lg" />
            <Avatar name="Mphatso Mwale" size="sm" />
            <AvatarGroup names={['Chikondi Banda', 'Thoko Phiri', 'Mphatso Mwale', 'Kondwani Gondwe', 'Tadala Chirwa', 'Limbani Nyirenda']} />
          </div>
        </Card>
      </Block>

      <Block id="feedback" title="Feedback" description="Alerts, progress, loading and empty states.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Alert tone="info" title="Heads up">
            Payroll for November closes on Friday.
          </Alert>
          <Alert tone="success" title="Saved" onDismiss={() => toast.info('Dismissed')}>
            Your changes are live.
          </Alert>
          <Alert tone="warning" title="Access restricted" action={<Button size="sm" variant="outline">Reconcile now</Button>}>
            You have an overdue expense report.
          </Alert>
          <Alert tone="danger" title="Sync failed">
            3 records could not be uploaded.
          </Alert>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="space-y-4 p-5">
            <Progress value={72} label="Budget used" showValue />
            <Progress value={45} label="KPI score" showValue thresholds={{ good: 70, warn: 50 }} />
            <Progress value={91} label="Attendance" showValue thresholds={{ good: 70, warn: 50 }} size="sm" />
          </Card>
          <Card className="space-y-3 p-5">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
            <SkeletonText lines={3} />
            <div className="flex items-center gap-2 text-sm text-muted">
              <Spinner /> Loading records…
            </div>
          </Card>
          <Card>
            <EmptyState compact icon="users" title="No employees yet" description="Import from Excel or add people one by one." action={<Button size="sm" icon="plus">Add employee</Button>} />
          </Card>
        </div>
      </Block>

      <Block id="forms" title="Forms" description="Field wrapper with label, hint and error; validation with useForm.">
        <Section title="New payment request" description="Validation runs on blur and submit.">
          <form
            noValidate
            onSubmit={form.handleSubmit(async () => {
              await new Promise((r) => setTimeout(r, 600))
              toast.success('Request submitted')
              form.reset()
            })}
            className="space-y-5"
          >
            <FormGrid>
              <Field label="Payee name" required error={form.errors.name}>
                <Input placeholder="e.g. Shire Logistics" {...form.bind('name')} />
              </Field>
              <Field label="Email" required error={form.errors.email} info="Remittance advice is emailed here.">
                <Input icon="mail" type="email" {...form.bind('email')} />
              </Field>
              <Field label="Amount" required error={form.errors.amount}>
                <Input type="number" prefix="MWK" {...form.bind('amount')} />
              </Field>
              <Field label="District" hint="Searchable select">
                <Combobox
                  value={single}
                  onChange={setSingle}
                  clearable
                  options={['Lilongwe', 'Blantyre', 'Mzuzu', 'Zomba', 'Kasungu', 'Mangochi'].map((d) => ({ value: d.toLowerCase(), label: d }))}
                />
              </Field>
              <Field label="Departments" hint="Multi-select">
                <Combobox
                  multiple
                  value={multi}
                  onChange={setMulti}
                  options={[
                    { value: 'hr', label: 'Human resources' },
                    { value: 'finance', label: 'Finance' },
                    { value: 'scm', label: 'Supply chain' },
                    { value: 'ops', label: 'Operations' },
                  ]}
                />
              </Field>
              <Field label="Payment method">
                <Select options={[{ value: 'bank', label: 'Bank transfer' }, { value: 'cash', label: 'Petty cash' }, { value: 'mobile', label: 'Mobile money' }]} />
              </Field>
              <Field label="Search" hint="Input with icon and clear">
                <Input icon="search" placeholder="Search…" value="cement" onChange={() => {}} onClear={() => toast.info('Cleared')} />
              </Field>
              <Field label="Disabled">
                <Input value="Read only value" disabled readOnly />
              </Field>
              <Field label="Notes" optional className="sm:col-span-2">
                <Textarea maxLength={300} showCount {...form.bind('notes')} />
              </Field>
              <Field label="Frequency" className="sm:col-span-2">
                <RadioGroup
                  variant="cards"
                  direction="horizontal"
                  value={radio}
                  onChange={setRadio}
                  options={[
                    { value: 'monthly', label: 'Monthly', description: 'Paid on the 25th' },
                    { value: 'quarterly', label: 'Quarterly', description: 'End of quarter' },
                    { value: 'yearly', label: 'Yearly', description: 'Once in December' },
                  ]}
                />
              </Field>
              <Field label="Supporting documents" className="sm:col-span-2">
                <FileDrop multiple maxSizeMb={5} hint="PDF or images up to 5 MB" files={files} onFiles={(f) => setFiles([...files, ...f])} onRemove={(f) => setFiles(files.filter((x) => x !== f))} />
              </Field>
            </FormGrid>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2">
                <Checkbox label="I confirm the details are correct" defaultChecked />
                <Switch label="Notify approver by SMS" checked={sw} onChange={setSw} />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => form.reset()}>
                  Reset
                </Button>
                <Button type="submit" loading={form.submitting}>
                  Submit request
                </Button>
              </div>
            </div>
          </form>
        </Section>
      </Block>

      <Block id="dropdowns" title="Dropdowns" description="Styled select, searchable combobox, date and date-range pickers, and menus with checkbox, radio and sub-menu items.">
        <Dropdowns />
      </Block>

      <Block id="overlays" title="Overlays" description="Modal, drawer, promise-based confirm, toasts and document PDFs.">
        <Card className="flex flex-wrap gap-2 p-5">
          <Button onClick={() => setModal(true)}>Open modal</Button>
          <Button variant="outline" onClick={() => setDrawer(true)}>
            Open drawer
          </Button>
          <Button
            variant="danger"
            onClick={async () => {
              const ok = await confirm({ tone: 'danger', title: 'Delete 12 records?', message: 'This cannot be undone.', typeToConfirm: 'DELETE', onConfirm: () => new Promise((r) => setTimeout(r, 700)) })
              if (ok) toast.success('Deleted')
            }}
          >
            Confirm (type to confirm)
          </Button>
          <Button variant="soft" onClick={() => toast.success({ title: 'Saved', description: 'Invoice INV-02481 updated.' })}>
            Success toast
          </Button>
          <Button variant="soft" onClick={() => toast.error({ title: 'Upload failed', description: 'File is larger than 10 MB.', action: { label: 'Retry', onClick: () => toast.info('Retrying…') } })}>
            Error toast
          </Button>
          <Button
            variant="outline"
            icon="download"
            onClick={() =>
              exportDocumentPdf({
                filename: 'LPO-00231',
                docType: 'Local Purchase Order',
                reference: 'LPO-00231',
                from: { name: 'Your Organisation Ltd', lines: ['P.O. Box 123, Lilongwe'] },
                to: { label: 'Supplier', name: 'Mangochi Builders', lines: ['Mangochi Boma'] },
                meta: [
                  { label: 'Date', value: fmt.date(new Date()) },
                  { label: 'Project', value: 'Ntchisi DHO Phase 2' },
                ],
                items: {
                  rows: products.slice(0, 5),
                  columns: [
                    { header: 'Item', value: (r) => r.name },
                    { header: 'Qty', value: (r) => (r.id * 3) % 40 || 5, format: 'integer' },
                    { header: 'Unit price', value: (r) => r.price, format: 'money' },
                  ],
                },
                totals: [{ label: 'Total', value: fmt.money(products.slice(0, 5).reduce((s, r) => s + r.price * ((r.id * 3) % 40 || 5), 0), 'MWK'), strong: true }],
                signatures: ['Requested by', 'Approved by', 'Received by'],
                currency: 'MWK',
              })
            }
          >
            Document PDF (LPO)
          </Button>
        </Card>
        <Modal
          open={modal}
          onClose={() => setModal(false)}
          icon="truck"
          title="Vehicle gate pass"
          description="Authorise a vehicle to leave site."
          footer={
            <>
              <Button variant="outline" onClick={() => setModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => (setModal(false), toast.success('Gate pass issued'))}>Issue pass</Button>
            </>
          }
        >
          <FormGrid>
            <Field label="Registration" required>
              <Input placeholder="BT 1234" data-autofocus />
            </Field>
            <Field label="Driver">
              <Input />
            </Field>
            <Field label="Purpose" className="sm:col-span-2">
              <Textarea rows={3} />
            </Field>
          </FormGrid>
        </Modal>
        <Drawer open={drawer} onClose={() => setDrawer(false)} title="Filters" description="Narrow the stock list" footer={<Button onClick={() => setDrawer(false)}>Apply</Button>}>
          <div className="space-y-4">
            <Field label="Category">
              <Select options={['Building', 'Steel', 'Roofing'].map((c) => ({ value: c, label: c }))} placeholder="Any" />
            </Field>
            <Field label="Low stock only">
              <Switch checked={sw} onChange={setSw} />
            </Field>
          </div>
        </Drawer>
      </Block>

      <Block id="navigation" title="Navigation" description="Tabs, breadcrumbs, steps, pagination and menus.">
        <Card className="space-y-6 p-5">
          <Tabs value={tab} onChange={setTab} items={[{ value: 'overview', label: 'Overview' }, { value: 'payroll', label: 'Payroll', count: 12 }, { value: 'leave', label: 'Leave' }, { value: 'docs', label: 'Documents', disabled: true }]} />
          <div className="flex flex-wrap items-center gap-4">
            <Tabs variant="pills" value={tab} onChange={setTab} items={[{ value: 'overview', label: 'Overview' }, { value: 'payroll', label: 'Payroll' }, { value: 'leave', label: 'Leave' }]} />
            <Tabs variant="segmented" value={tab} onChange={setTab} items={[{ value: 'overview', label: 'Overview' }, { value: 'payroll', label: 'Payroll' }, { value: 'leave', label: 'Leave' }]} />
          </div>
          <Breadcrumbs items={[{ label: 'HR', href: '#' }, { label: 'Employees', href: '#' }, { label: 'Chikondi Banda' }]} />
          <Steps current={2} steps={[{ label: 'Requested', description: 'By site clerk' }, { label: 'Reviewed', description: 'Supply chain' }, { label: 'Approved', description: 'Finance' }, { label: 'Paid' }]} />
          <Pagination page={page} pageCount={24} onChange={setPage} total={236} pageSize={10} />
          <Menu
            trigger={<Button variant="outline">Actions menu</Button>}
            align="start"
            items={[{ heading: 'Record' }, { label: 'Edit', icon: 'edit', hint: 'E' }, { label: 'Email', icon: 'mail' }, 'divider', { label: 'Delete', icon: 'trash', danger: true, onSelect: () => toast.error('Deleted') }]}
          />
        </Card>
      </Block>

      <Block id="table" title="Data table" description="Search, sort, select, bulk and row actions, column toggle, Excel and PDF export of the filtered rows.">
        <DataTable
          data={products}
          columns={columns}
          rowKey={(r) => r.id}
          selectable
          searchPlaceholder="Search products…"
          bulkActions={(rows, clear) => (
            <Button size="sm" variant="danger" icon="trash" onClick={() => (toast.success(`${rows.length} removed`), clear())}>
              Remove
            </Button>
          )}
          rowActions={() => [{ label: 'Edit', icon: 'edit' }, 'divider', { label: 'Delete', icon: 'trash', danger: true }]}
          exportable={{ filename: 'stock-register', title: 'Stock register', subtitle: 'All stores', currency: 'MWK', footerText: 'thePoet21 UI showcase' }}
        />
      </Block>

      <Block id="analytics" title="Analytics" description="KPI tiles, charts with chart/table toggle and export; colours use the validated categorical palette.">
        <StatGrid>
          <StatCard label="Revenue" value="MWK 4.2M" icon="wallet" delta={0.124} trend={months.map((m) => m.revenue)} />
          <StatCard label="Orders" value="1,284" icon="bag" tone="blue" delta={0.032} trend={months.map((m) => m.orders)} />
          <StatCard label="Returns" value="64" tone="amber" delta={0.18} goodWhen="down" sub="Higher than usual" />
          <StatCard label="Staff on site" value="212" icon="users" tone="green" sub="of 240 rostered" />
        </StatGrid>
        <div className="grid gap-6 xl:grid-cols-3">
          <ChartCard
            className="xl:col-span-2"
            title="Orders vs returns"
            description="Last 12 months"
            ranges={[{ value: '6m', label: '6M' }, { value: '12m', label: '12M' }]}
            range={range}
            onRangeChange={setRange}
            data={range === '6m' ? months.slice(-6) : months}
            columns={[
              { header: 'Month', value: (r) => r.month },
              { header: 'Orders', value: (r) => r.orders, format: 'integer', total: true },
              { header: 'Returns', value: (r) => r.returns, format: 'integer', total: true },
            ]}
            exportOptions={{ filename: 'orders-vs-returns', title: 'Orders vs returns' }}
          >
            <AreaChart data={range === '6m' ? months.slice(-6) : months} x="month" series={[{ key: 'orders', label: 'Orders' }, { key: 'returns', label: 'Returns' }]} />
          </ChartCard>
          <ChartCard title="Spend by category">
            <DonutChart data={[{ label: 'Materials', value: 4200 }, { label: 'Labour', value: 3100 }, { label: 'Plant hire', value: 1800 }, { label: 'Transport', value: 900 }]} height={170} />
          </ChartCard>
          <ChartCard title="Monthly revenue" description="Bars">
            <BarChart data={months.slice(-6)} x="month" series={[{ key: 'revenue', label: 'Revenue' }]} height={220} />
          </ChartCard>
          <ChartCard title="Orders trend" description="Line">
            <LineChart data={months} x="month" series={[{ key: 'orders', label: 'Orders' }, { key: 'returns', label: 'Returns' }]} height={220} />
          </ChartCard>
          <Section title="Top sites">
            <BarList items={[{ label: 'Ntchisi DHO', value: 482 }, { label: 'Balaka', value: 365 }, { label: 'Head office', value: 240 }, { label: 'Mzuzu depot', value: 132 }]} />
          </Section>
        </div>
      </Block>

      <Block id="layout" title="Layout" description="Sections, description lists and timelines for detail pages. The whole page is an AppShell.">
        <div className="grid gap-6 lg:grid-cols-3">
          <Section title="Employee" className="lg:col-span-2" action={<Button size="sm" variant="outline" icon="edit">Edit</Button>}>
            <DescriptionList
              items={[
                { label: 'Name', value: 'Chikondi Banda' },
                { label: 'Position', value: 'Site engineer' },
                { label: 'Branch', value: 'Ntchisi' },
                { label: 'Start date', value: fmt.date('2023-03-01') },
                { label: 'Status', value: <StatusBadge status="active" /> },
                { label: 'Manager', value: 'Thoko Phiri' },
              ]}
            />
          </Section>
          <Section title="Approval trail">
            <Timeline
              items={[
                { title: 'Paid by finance', time: 'Today', tone: 'success' },
                { title: 'Approved by director', time: 'Yesterday', tone: 'primary' },
                { title: 'Submitted', description: 'Funds request MWK 1.2M', time: '2 d ago', tone: 'neutral' },
              ]}
            />
          </Section>
        </div>
      </Block>
    </div>
  )
}

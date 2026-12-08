import { useState } from 'react'
import { Button, Combobox, Drawer, Field, FileDrop, FormGrid, Input, Modal, RadioGroup, SelectMenu, DatePicker, Textarea, rules, toast, useForm } from '@thepoet21/ui'
import { customers_, departments, invoiceStore, type Invoice, type InvoiceStatus } from '../data/mock'
import { system } from '../system.config'

type Values = {
  customer: string
  department: string
  issued: string
  due: string
  amount: number | ''
  status: InvoiceStatus
  notes: string
}

const empty = (): Values => {
  const today = new Date().toISOString().slice(0, 10)
  const due = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  return { customer: '', department: '', issued: today, due, amount: '', status: 'draft', notes: '' }
}

function useInvoiceForm(initial: Values) {
  return useForm<Values>(initial, {
    customer: rules.required('Choose a customer'),
    department: rules.required('Choose a department'),
    issued: rules.required(),
    due: [rules.required(), (v, all) => (v && all.issued && String(v) < all.issued ? 'Due date must be after the issue date' : null)],
    amount: [rules.required('Enter the amount'), rules.min(1, 'Amount must be more than zero')],
  })
}

function Fields({ form, customers, setCustomers }: { form: ReturnType<typeof useInvoiceForm>; customers: string[]; setCustomers: (c: string[]) => void }) {
  const [files, setFiles] = useState<File[]>([])
  return (
    <FormGrid>
      <Field label="Customer" required error={form.errors.customer} className="sm:col-span-2">
        <Combobox
          options={customers.map((c) => ({ value: c, label: c }))}
          value={form.values.customer || null}
          onChange={(v) => form.setValue('customer', v ?? '')}
          placeholder="Search customers…"
          onCreate={(name) => {
            setCustomers([...customers, name])
            form.setValue('customer', name)
          }}
        />
      </Field>
      <Field label="Department" required error={form.errors.department}>
        <SelectMenu placeholder="Select department" options={departments.map((d) => ({ value: d, label: d }))} value={form.values.department || null} onChange={(v) => form.setValue('department', v ?? '')} />
      </Field>
      <Field label="Amount" required error={form.errors.amount}>
        <Input type="number" min={0} step={1000} prefix={system.currency} placeholder="0" {...form.bind('amount')} />
      </Field>
      <Field label="Issue date" required error={form.errors.issued}>
        <DatePicker value={form.values.issued || null} onChange={(v) => form.setValue('issued', v ?? '')} clearable={false} />
      </Field>
      <Field label="Due date" required error={form.errors.due} hint="Defaults to 30 days after issue.">
        <DatePicker value={form.values.due || null} onChange={(v) => form.setValue('due', v ?? '')} min={form.values.issued || undefined} clearable={false} />
      </Field>
      <Field label="Status" className="sm:col-span-2">
        <RadioGroup
          variant="cards"
          direction="horizontal"
          value={form.values.status}
          onChange={(v) => form.setValue('status', v)}
          options={[
            { value: 'draft', label: 'Draft', description: 'Not visible to the customer' },
            { value: 'sent', label: 'Send now', description: 'Email the invoice' },
            { value: 'paid', label: 'Already paid', description: 'Record as settled' },
          ]}
        />
      </Field>
      <Field label="Notes" optional className="sm:col-span-2">
        <Textarea rows={3} maxLength={500} showCount placeholder="Payment terms, PO number…" {...form.bind('notes')} />
      </Field>
      <Field label="Attachments" optional className="sm:col-span-2">
        <FileDrop multiple maxSizeMb={10} accept=".pdf,.png,.jpg,.xlsx" hint="PDF, images or Excel up to 10 MB" files={files} onFiles={(f) => setFiles([...files, ...f])} onRemove={(f) => setFiles(files.filter((x) => x !== f))} />
      </Field>
    </FormGrid>
  )
}

export function CreateInvoiceModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated?: (inv: Invoice) => void }) {
  const form = useInvoiceForm(empty())
  const [customers, setCustomers] = useState(customers_)
  const close = () => {
    form.reset(empty())
    onClose()
  }
  const submit = form.handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 400))
    const inv = invoiceStore.create({ ...v, amount: Number(v.amount) })
    if (v.status === 'paid') invoiceStore.update(inv.id, { paid: inv.amount })
    toast.success({ title: 'Invoice created', description: `${inv.number} · ${inv.customer}` })
    onCreated?.(inv)
    close()
  })
  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      icon="file-plus"
      title="New invoice"
      description="Bill a customer for completed work."
      onSubmit={submit}
      dismissible={!form.submitting}
      footer={
        <>
          <Button variant="outline" onClick={close} disabled={form.submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={form.submitting}>
            Create invoice
          </Button>
        </>
      }
    >
      <Fields form={form} customers={customers} setCustomers={setCustomers} />
    </Modal>
  )
}

export function EditInvoiceDrawer({ invoice, onClose }: { invoice: Invoice | null; onClose: () => void }) {
  return (
    <Drawer open={!!invoice} onClose={onClose} width="lg" icon="edit" title={invoice ? `Edit ${invoice.number}` : ''} description={invoice?.customer}>
      {invoice && <EditBody key={invoice.id} invoice={invoice} onClose={onClose} />}
    </Drawer>
  )
}

function EditBody({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const form = useInvoiceForm({ ...invoice, notes: invoice.notes ?? '' })
  const [customers, setCustomers] = useState(customers_)
  const submit = form.handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 300))
    invoiceStore.update(invoice.id, { ...v, amount: Number(v.amount) })
    toast.success(`${invoice.number} updated`)
    onClose()
  })
  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Fields form={form} customers={customers} setCustomers={setCustomers} />
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={form.submitting} disabled={!form.dirty}>
          Save changes
        </Button>
      </div>
    </form>
  )
}

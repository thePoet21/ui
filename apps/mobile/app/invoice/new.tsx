import { useState } from 'react'
import { router } from 'expo-router'
import { Button, Combobox, DatePicker, Field, FormGrid, Input, RadioGroup, Screen, SelectMenu, Textarea, rules, toast, useForm } from '@thepoet21/native'
import { customers_, departments, invoiceStore, system, type InvoiceStatus } from '../../src/shared'

type Values = { customer: string; department: string; issued: string; due: string; amount: number | ''; status: InvoiceStatus; notes: string }

export default function NewInvoice() {
  const today = new Date().toISOString().slice(0, 10)
  const due = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  const [customers, setCustomers] = useState<string[]>(customers_)
  const form = useForm<Values>(
    { customer: '', department: '', issued: today, due, amount: '', status: 'draft', notes: '' },
    {
      customer: rules.required('Choose a customer'),
      department: rules.required('Choose a department'),
      due: [rules.required(), (v, all) => (v && all.issued && String(v) < all.issued ? 'Due date must be after the issue date' : null)],
      amount: [rules.required('Enter the amount'), rules.min(1, 'Amount must be more than zero')],
    },
  )
  const submit = form.handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 400))
    const inv = invoiceStore.create({ ...v, amount: Number(v.amount) })
    if (v.status === 'paid') invoiceStore.update(inv.id, { paid: inv.amount })
    toast.success({ title: 'Invoice created', description: `${inv.number} · ${inv.customer}` })
    router.back()
  })

  return (
    <Screen
      footer={
        <Button block size="lg" loading={form.submitting} onPress={() => submit()}>
          Create invoice
        </Button>
      }
    >
      <FormGrid>
        <Field label="Customer" required error={form.errors.customer}>
          <Combobox
            value={form.values.customer || null}
            onChange={(v) => form.setValue('customer', v ?? '')}
            options={customers.map((c) => ({ value: c, label: c }))}
            placeholder="Search customers…"
            onCreate={(n) => (setCustomers([...customers, n]), form.setValue('customer', n))}
          />
        </Field>
        <Field label="Department" required error={form.errors.department}>
          <SelectMenu value={form.values.department || null} onChange={(v) => form.setValue('department', v ?? '')} placeholder="Select department" options={departments.map((d) => ({ value: d, label: d }))} />
        </Field>
        <Field label="Amount" required error={form.errors.amount}>
          <Input keyboardType="numeric" prefix={system.currency} placeholder="0" value={String(form.values.amount)} onChangeText={(t) => form.setValue('amount', t === '' ? '' : Number(t.replace(/[^\d.]/g, '')))} />
        </Field>
        <Field label="Issue date" required>
          <DatePicker value={form.values.issued} onChange={(v) => form.setValue('issued', v ?? '')} clearable={false} />
        </Field>
        <Field label="Due date" required error={form.errors.due} hint="Defaults to 30 days after issue.">
          <DatePicker value={form.values.due} onChange={(v) => form.setValue('due', v ?? '')} min={form.values.issued} clearable={false} />
        </Field>
        <Field label="Status">
          <RadioGroup
            variant="cards"
            value={form.values.status}
            onChange={(v) => form.setValue('status', v)}
            options={[
              { value: 'draft', label: 'Draft', description: 'Not visible to the customer' },
              { value: 'sent', label: 'Send now', description: 'Email the invoice' },
              { value: 'paid', label: 'Already paid', description: 'Record as settled' },
            ]}
          />
        </Field>
        <Field label="Notes" optional>
          <Textarea placeholder="Payment terms, PO number…" value={form.values.notes} onChangeText={(t) => form.setValue('notes', t)} maxLength={500} />
        </Field>
      </FormGrid>
    </Screen>
  )
}

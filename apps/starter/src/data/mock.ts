import { useSyncExternalStore } from 'react'
// Platform-neutral demo data (shared with the Expo app).
export interface ShellNotification {
  id: string | number
  title: string
  body?: string
  time?: string
  unread?: boolean
  href?: string
}

/**
 * Demo data + a tiny in-memory store. Swap these hooks for API calls
 * (fetch / React Query / Inertia props) when wiring a real backend.
 */

export type InvoiceStatus = 'draft' | 'sent' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled'
export interface Invoice {
  id: string
  number: string
  customer: string
  department: string
  issued: string
  due: string
  amount: number
  paid: number
  status: InvoiceStatus
  notes?: string
}
export interface Customer {
  id: string
  name: string
  contact: string
  email: string
  district: string
  invoices: number
  balance: number
  status: 'active' | 'inactive'
}

let seed = 42
const rand = () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const pick = <T,>(a: readonly T[]) => a[Math.floor(rand() * a.length)]

export const customers_ = ['Lilongwe Water Board', 'Blantyre Cement Works', 'Mzuzu Agro Traders', 'Lake Shore Lodges', 'Kasungu Tobacco Co.', 'Zomba Health Trust', 'Shire Logistics', 'Dedza Pottery Ltd', 'Salima Fisheries', 'Nkhata Bay Resorts', 'Chitipa Coffee Growers', 'Mangochi Builders']
export const departments = ['Projects', 'Supply Chain', 'Logistics', 'Consulting', 'Maintenance'] as const
const districts = ['Lilongwe', 'Blantyre', 'Mzuzu', 'Zomba', 'Kasungu', 'Mangochi', 'Salima', 'Dedza']
const statuses: InvoiceStatus[] = ['paid', 'paid', 'paid', 'paid', 'sent', 'sent', 'partially_paid', 'draft', 'cancelled']

const day = 86400000
const today = new Date('2026-11-15T09:00:00')
const iso = (d: Date) => d.toISOString().slice(0, 10)

let invoices: Invoice[] = Array.from({ length: 86 }, (_, i) => {
  const issued = new Date(today.getTime() - Math.floor(rand() * 300) * day)
  const due = new Date(issued.getTime() + 30 * day)
  const amount = Math.round((150_000 + rand() * 4_800_000) / 1000) * 1000
  let status = pick(statuses)
  if ((status === 'sent' || status === 'partially_paid') && due < today) status = rand() < 0.3 ? 'overdue' : 'paid'
  const paid = status === 'paid' ? amount : status === 'partially_paid' ? Math.round(amount * (0.3 + rand() * 0.5)) : 0
  return {
    id: String(i + 1),
    number: `INV-${String(2400 + i).padStart(5, '0')}`,
    customer: pick(customers_),
    department: pick(departments),
    issued: iso(issued),
    due: iso(due),
    amount,
    paid,
    status,
  }
}).sort((a, b) => b.issued.localeCompare(a.issued))

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useInvoices() {
  return useSyncExternalStore(subscribe, () => invoices)
}

export const invoiceStore = {
  get: (id: string) => invoices.find((i) => i.id === id),
  create: (data: Omit<Invoice, 'id' | 'number' | 'paid'>) => {
    const next = Math.max(...invoices.map((i) => Number(i.id))) + 1
    const inv: Invoice = { ...data, id: String(next), number: `INV-${String(2400 + next).padStart(5, '0')}`, paid: 0 }
    invoices = [inv, ...invoices]
    emit()
    return inv
  },
  update: (id: string, patch: Partial<Invoice>) => {
    invoices = invoices.map((i) => (i.id === id ? { ...i, ...patch } : i))
    emit()
  },
  remove: (ids: string[]) => {
    invoices = invoices.filter((i) => !ids.includes(i.id))
    emit()
  },
}

export function useCustomers(): Customer[] {
  const list = useInvoices()
  return customers_.map((name, i) => {
    const mine = list.filter((x) => x.customer === name)
    const first = name.split(' ')[0]
    return {
      id: String(i + 1),
      name,
      contact: ['Chikondi Banda', 'Thoko Phiri', 'Mphatso Mwale', 'Kondwani Gondwe', 'Tadala Chirwa', 'Limbani Nyirenda'][i % 6],
      email: `accounts@${first.toLowerCase().replace(/[^a-z]/g, '')}.mw`,
      district: districts[i % districts.length],
      invoices: mine.length,
      balance: mine.filter((x) => x.status !== 'cancelled' && x.status !== 'draft').reduce((s, x) => s + x.amount - x.paid, 0),
      status: i % 7 === 6 ? 'inactive' : 'active',
    }
  })
}

/** Monthly revenue vs collections, last 12 months. */
export function monthlySeries(list: Invoice[]) {
  const months: { month: string; key: string; invoiced: number; collected: number; target: number }[] = []
  for (let m = 11; m >= 0; m--) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    months.push({ month: d.toLocaleDateString('en-GB', { month: 'short' }), key, invoiced: 0, collected: 0, target: 9_000_000 })
  }
  for (const inv of list) {
    const row = months.find((m) => inv.issued.startsWith(m.key))
    if (!row || inv.status === 'cancelled') continue
    row.invoiced += inv.amount
    row.collected += inv.paid
  }
  return months
}

export function byDepartment(list: Invoice[]) {
  return departments.map((d) => ({ label: d, value: list.filter((i) => i.department === d && i.status !== 'cancelled').reduce((s, i) => s + i.amount, 0) }))
}

export const activity = [
  { id: 1, title: 'INV-02485 marked as paid', description: 'Lake Shore Lodges · MWK 1,240,000', time: '12 min ago', tone: 'success' as const },
  { id: 2, title: 'New invoice drafted', description: 'Shire Logistics — awaiting approval', time: '1 h ago', tone: 'primary' as const },
  { id: 3, title: 'Payment reminder sent', description: '4 overdue invoices', time: '3 h ago', tone: 'warning' as const },
  { id: 4, title: 'INV-02461 cancelled', description: 'Duplicate of INV-02460', time: 'Yesterday', tone: 'danger' as const },
  { id: 5, title: 'Customer added', description: 'Chitipa Coffee Growers', time: '2 d ago', tone: 'neutral' as const },
]

export const notifications: ShellNotification[] = [
  { id: 1, title: '3 invoices are overdue', body: 'Blantyre Cement Works, Salima Fisheries and 1 more.', time: '10 min ago', unread: true, href: '/invoices' },
  { id: 2, title: 'Monthly report ready', body: 'October collections report is available.', time: '2 h ago', unread: true, href: '/reports' },
  { id: 3, title: 'Theme updated', body: 'Branding was changed in Settings.', time: 'Yesterday' },
]

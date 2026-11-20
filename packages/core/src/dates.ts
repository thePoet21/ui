/** Date helpers shared by the web and native pickers. Values are ISO dates ("2026-11-17"), local time. */

export type ISODate = string
export interface DateRange {
  from: ISODate
  to: ISODate
}

const pad = (n: number) => String(n).padStart(2, '0')
export const toISODate = (d: Date): ISODate => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromISODate = (s: ISODate) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), 28))
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)
export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.toDateString() === b.toDateString()
export const today = () => {
  const t = new Date()
  return new Date(t.getFullYear(), t.getMonth(), t.getDate())
}

/** The 6×7 grid of days shown for a month, starting on `weekStartsOn` (0 = Sunday, 1 = Monday). */
export function monthGrid(month: Date, weekStartsOn = 1) {
  const first = startOfMonth(month)
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  return Array.from({ length: 42 }, (_, i) => addDays(first, i - offset))
}

export function weekdayLabels(locale = 'en-GB', weekStartsOn = 1, style: 'narrow' | 'short' = 'narrow') {
  return Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: style }).format(new Date(2024, 0, 1 + ((i + weekStartsOn - 1 + 7) % 7))))
}

export function isDayDisabled(d: Date, min?: Date, max?: Date, isDisabled?: (d: Date) => boolean) {
  return (min && d < min) || (max && d > max) || !!isDisabled?.(d)
}

/** Ready-made ranges for report filters. */
export function rangePresets(weekStartsOn = 1): { label: string; range: () => DateRange }[] {
  const r = (from: Date, to: Date) => ({ from: toISODate(from), to: toISODate(to) })
  return [
    { label: 'Today', range: () => r(today(), today()) },
    { label: 'Yesterday', range: () => r(addDays(today(), -1), addDays(today(), -1)) },
    { label: 'Last 7 days', range: () => r(addDays(today(), -6), today()) },
    { label: 'Last 30 days', range: () => r(addDays(today(), -29), today()) },
    {
      label: 'This week',
      range: () => {
        const t = today()
        const start = addDays(t, -((t.getDay() - weekStartsOn + 7) % 7))
        return r(start, addDays(start, 6))
      },
    },
    { label: 'This month', range: () => r(startOfMonth(today()), new Date(today().getFullYear(), today().getMonth() + 1, 0)) },
    { label: 'Last month', range: () => r(new Date(today().getFullYear(), today().getMonth() - 1, 1), new Date(today().getFullYear(), today().getMonth(), 0)) },
    {
      label: 'This quarter',
      range: () => {
        const q = Math.floor(today().getMonth() / 3)
        return r(new Date(today().getFullYear(), q * 3, 1), new Date(today().getFullYear(), q * 3 + 3, 0))
      },
    },
    { label: 'This year', range: () => r(new Date(today().getFullYear(), 0, 1), new Date(today().getFullYear(), 11, 31)) },
    { label: 'Last year', range: () => r(new Date(today().getFullYear() - 1, 0, 1), new Date(today().getFullYear() - 1, 11, 31)) },
  ]
}

/** "9 Nov 2026 – 20 Nov 2026", or a single date when from = to. */
export function formatRange(range: DateRange, locale = 'en-GB', format: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const f = new Intl.DateTimeFormat(locale, format)
  return range.from === range.to ? f.format(fromISODate(range.from)) : `${f.format(fromISODate(range.from))} – ${f.format(fromISODate(range.to))}`
}

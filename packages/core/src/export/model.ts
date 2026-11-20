/** Export model shared by web and native: columns, options, value formatting. */

export type ExportFormat = 'text' | 'number' | 'integer' | 'money' | 'percent' | 'date'

export interface ExportColumn<T> {
  header: string
  value: (row: T) => unknown
  format?: ExportFormat
  /** Approximate width in characters (Excel) — auto-sized when omitted. */
  width?: number
  /** Add a SUM for this column in the totals row. */
  total?: boolean
  align?: 'left' | 'right' | 'center'
}

export interface ExportOptions {
  /** File name without extension. */
  filename: string
  /** Report title shown above the table. */
  title?: string
  /** Second line: filters applied, period, organisation… */
  subtitle?: string
  sheetName?: string
  /** ISO currency for `money` columns (default USD). */
  currency?: string
  /** Header colour (hex). Defaults to the theme's primary. */
  brandColor?: string
  /** PDF page orientation. Auto: landscape when more than 6 columns. */
  orientation?: 'portrait' | 'landscape'
  /** Organisation / system name printed in the PDF footer. */
  footerText?: string
  locale?: string
}

export const isNumericFormat = (f?: ExportFormat) => f === 'number' || f === 'integer' || f === 'money' || f === 'percent'

export function toNumber(v: unknown) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v === 'string' && v.trim() !== '' && !isNaN(Number(v))) return Number(v)
  return null
}

export function toDate(v: unknown): Date | null {
  if (v == null || v === '') return null
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v
  const s = String(v)
  // "2026-11-17" → local midnight (avoid the UTC shift of new Date('2026-11-17'))
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(s)
  return isNaN(d.getTime()) ? null : d
}

/** Human-readable value for PDFs and on-screen tables. */
export function displayValue(v: unknown, format: ExportFormat | undefined, currency = 'USD', locale = 'en-GB'): string {
  if (v == null || v === '') return ''
  const n = toNumber(v)
  switch (format) {
    case 'money':
      return n == null ? String(v) : new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n)
    case 'number':
      return n == null ? String(v) : new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(n)
    case 'integer':
      return n == null ? String(v) : new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n)
    case 'percent':
      return n == null ? String(v) : new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(n)
    case 'date': {
      const d = toDate(v)
      return d ? new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(d) : String(v)
    }
    default:
      return String(v)
  }
}

export const generatedStamp = (locale = 'en-GB') => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())

export function totalsRow<T>(rows: T[], columns: ExportColumn<T>[], currency?: string, locale?: string): string[] | null {
  if (!rows.length || !columns.some((c) => c.total)) return null
  return columns.map((c, i) => {
    if (c.total) return displayValue(rows.reduce((s, r) => s + (toNumber(c.value(r)) ?? 0), 0), c.format ?? 'number', currency, locale)
    return i === 0 ? 'Total' : ''
  })
}

/** Uint8Array → base64 (works in browsers, Node and Hermes). */
export function toBase64(bytes: Uint8Array) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  let out = ''
  let i = 0
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2]
    out += chars[(n >> 18) & 63] + chars[(n >> 12) & 63] + chars[(n >> 6) & 63] + chars[n & 63]
  }
  const rest = bytes.length - i
  if (rest === 1) {
    const n = bytes[i] << 16
    out += chars[(n >> 18) & 63] + chars[(n >> 12) & 63] + '=='
  } else if (rest === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8)
    out += chars[(n >> 18) & 63] + chars[(n >> 12) & 63] + chars[(n >> 6) & 63] + '='
  }
  return out
}

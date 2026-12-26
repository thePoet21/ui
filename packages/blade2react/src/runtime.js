/** Written to resources/js/blade.jsx in the Laravel app: small stand-ins for PHP/Blade helpers. */
export const runtime = `// Helpers used by pages converted with blade2react.
import { Link } from '@inertiajs/react'

export const entries = (value) => (value ? Object.entries(value) : [])
export const size = (value) => entries(value).length
export const isEmpty = (value) => !value || value === '0' || (typeof value === 'object' && size(value) === 0)
export const sum = (list, key) => Object.values(list ?? {}).reduce((t, i) => t + Number(key ? i[key] : i), 0)
export const limit = (value, length = 100, end = '...') =>
  String(value ?? '').length > length ? String(value).slice(0, length).trimEnd() + end : String(value ?? '')
export const ucfirst = (value) => String(value ?? '').replace(/^./, (c) => c.toUpperCase())
export const ucwords = (value) => String(value ?? '').replace(/(^|\\s)\\S/g, (c) => c.toUpperCase())
export const numberFormat = (value, decimals = 0) =>
  Number(value ?? 0).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
export const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.content ?? ''
export const css = (text) =>
  Object.fromEntries(
    String(text ?? '').split(';').filter((rule) => rule.includes(':')).map((rule) => {
      const at = rule.indexOf(':')
      const key = rule.slice(0, at).trim()
      return [key.startsWith('--') ? key : key.replace(/-(\\w)/g, (_, c) => c.toUpperCase()), rule.slice(at + 1).trim()]
    }),
  )
export const loopInfo = (index, count) => ({
  index, count, iteration: index + 1, remaining: count - index - 1,
  first: index === 0, last: index === count - 1, even: index % 2 === 1, odd: index % 2 === 0,
})

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** PHP date() formats, for the common letters. Times show in the browser's time zone. */
export function formatDate(value, format = 'Y-m-d') {
  if (!value) return ''
  const d = /^\\d{4}-\\d{2}-\\d{2}$/.test(value) ? new Date(value + 'T00:00:00') : new Date(value)
  const pad = (n) => String(n).padStart(2, '0')
  const map = {
    Y: d.getFullYear(), y: pad(d.getFullYear() % 100), m: pad(d.getMonth() + 1), n: d.getMonth() + 1,
    M: MONTHS[d.getMonth()].slice(0, 3), F: MONTHS[d.getMonth()], d: pad(d.getDate()), j: d.getDate(),
    D: DAYS[d.getDay()].slice(0, 3), l: DAYS[d.getDay()], H: pad(d.getHours()), G: d.getHours(),
    h: pad(d.getHours() % 12 || 12), g: d.getHours() % 12 || 12, i: pad(d.getMinutes()), s: pad(d.getSeconds()),
    A: d.getHours() < 12 ? 'AM' : 'PM', a: d.getHours() < 12 ? 'am' : 'pm',
  }
  return format.replace(/[A-Za-z]/g, (c) => map[c] ?? c)
}

export function Pagination({ links }) {
  if (!links || links.length <= 3) return null
  return (
    <nav aria-label="Pagination" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
      {links.map((link, i) => {
        const label = link.label.replace('&laquo;', '«').replace('&raquo;', '»')
        return link.url ? (
          <Link key={i} href={link.url} aria-current={link.active ? 'page' : undefined} style={{ padding: '4px 10px', fontWeight: link.active ? 700 : 400 }}>{label}</Link>
        ) : (
          <span key={i} style={{ padding: '4px 10px', opacity: 0.5 }}>{label}</span>
        )
      })}
    </nav>
  )
}
`

/** Small, locale-aware formatters every admin system ends up writing. */
export const fmt = {
  number: (n: number, opts?: Intl.NumberFormatOptions, locale = 'en-GB') => new Intl.NumberFormat(locale, opts).format(n),
  compact: (n: number, locale = 'en-GB') => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n),
  money: (n: number, currency = 'USD', locale = 'en-GB'): string =>
    new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: Math.abs(n) >= 1000 || Number.isInteger(n) ? 0 : 2 }).format(n),
  percent: (n: number, digits = 1, locale = 'en-GB') =>
    new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: digits }).format(n),
  date: (d: string | number | Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }, locale = 'en-GB') =>
    new Intl.DateTimeFormat(locale, opts).format(new Date(d)),
  ago: (d: string | number | Date): string => {
    const s = (Date.now() - new Date(d).getTime()) / 1000
    if (s < 60) return 'just now'
    if (s < 3600) return `${Math.round(s / 60)} min ago`
    if (s < 86400) return `${Math.round(s / 3600)} h ago`
    if (s < 86400 * 30) return `${Math.round(s / 86400)} d ago`
    return fmt.date(d)
  },
  initials: (name: string) =>
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join(''),
}

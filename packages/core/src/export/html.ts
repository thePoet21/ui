/**
 * Print-ready HTML for reports and single-record documents. Native turns these
 * into PDFs with the platform print engine (expo-print); the layout mirrors the
 * web jsPDF output so both platforms produce the same-looking documents.
 */
import { displayValue, generatedStamp, isNumericFormat, totalsRow, type ExportColumn, type ExportOptions } from './model'

const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const BASE_CSS = (brand: string, landscape: boolean) => `
@page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 16mm 14mm 18mm; }
* { box-sizing: border-box; }
body { font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111827; font-size: 10.5px; margin: 0; }
.bar { height: 6px; background: ${brand}; margin: -16mm -14mm 14px; }
h1 { font-size: 20px; margin: 0 0 4px; }
.sub { color: #6b7280; font-size: 10px; margin-bottom: 14px; }
table { width: 100%; border-collapse: collapse; }
thead { display: table-header-group; }
tfoot { display: table-row-group; }
th { background: ${brand}; color: #fff; text-align: left; font-weight: 700; padding: 7px 8px; font-size: 10px; }
td { padding: 6px 8px; border-bottom: 0.5px solid #e5e7eb; vertical-align: top; }
tbody tr:nth-child(even) td { background: #f8f9fb; }
tr { page-break-inside: avoid; }
.r { text-align: right; } .c { text-align: center; }
.total td { font-weight: 700; background: #f3f4f6; border-top: 1.5px solid #111827; }
.foot { position: fixed; bottom: -12mm; left: 0; right: 0; color: #9ca3af; font-size: 8.5px; display: flex; justify-content: space-between; }
`

/** Table report: title block, branded header, zebra rows, totals, footer. */
export function reportHtml<T>(rows: T[], columns: ExportColumn<T>[], opts: ExportOptions & { brandColor: string }) {
  const locale = opts.locale ?? 'en-GB'
  const currency = opts.currency ?? 'USD'
  const landscape = (opts.orientation ?? (columns.length > 6 ? 'landscape' : 'portrait')) === 'landscape'
  const align = (c: ExportColumn<T>) => (c.align === 'center' ? 'c' : c.align === 'right' || (!c.align && isNumericFormat(c.format)) ? 'r' : '')
  const totals = totalsRow(rows, columns, currency, locale)
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS(opts.brandColor, landscape)}</style></head><body>
<div class="bar"></div>
${opts.title ? `<h1>${esc(opts.title)}</h1>` : ''}
<div class="sub">${esc([opts.subtitle, `Generated ${generatedStamp(locale)}`, `${rows.length} record${rows.length === 1 ? '' : 's'}`].filter(Boolean).join('  ·  '))}</div>
<table>
<thead><tr>${columns.map((c) => `<th class="${align(c)}">${esc(c.header)}</th>`).join('')}</tr></thead>
<tbody>${rows.map((r) => `<tr>${columns.map((c) => `<td class="${align(c)}">${esc(displayValue(c.value(r), c.format, currency, locale))}</td>`).join('')}</tr>`).join('')}</tbody>
${totals ? `<tfoot><tr class="total">${totals.map((t, i) => `<td class="${align(columns[i])}">${esc(t)}</td>`).join('')}</tr></tfoot>` : ''}
</table>
<div class="foot"><span>${esc(opts.footerText ?? '')}</span><span></span></div>
</body></html>`
}

export interface DocumentPdfOptions<T> {
  filename: string
  /** Document type in the header, e.g. "INVOICE", "LOCAL PURCHASE ORDER", "PAYSLIP". */
  docType: string
  /** Document number / reference shown under the type. */
  reference?: string
  /** Issuer block (top-left): organisation name then address/contact lines. */
  from: { name: string; lines?: string[] }
  /** Recipient block, e.g. { label: 'Bill to', name, lines }. */
  to?: { label?: string; name: string; lines?: string[] }
  /** Key facts on the right: Issue date, Due date, Status… */
  meta?: { label: string; value: string }[]
  /** Line items. */
  items?: { rows: T[]; columns: ExportColumn<T>[] }
  /** Totals block under the items: [{label:'Subtotal', value:'…'}, {label:'Total', value:'…', strong:true}] */
  totals?: { label: string; value: string; strong?: boolean }[]
  notes?: string
  /** Signature lines at the bottom, e.g. ['Prepared by', 'Approved by']. */
  signatures?: string[]
  /** Big diagonal stamp such as PAID / DRAFT / CANCELLED. */
  stamp?: string
  brandColor?: string
  currency?: string
  locale?: string
  footerText?: string
}

/** Single-record document (invoice, LPO, gate pass, payslip, receipt). */
export function documentHtml<T>(o: DocumentPdfOptions<T> & { brandColor: string }) {
  const locale = o.locale ?? 'en-GB'
  const currency = o.currency ?? 'USD'
  const b = o.brandColor
  const cols = o.items?.columns ?? []
  const align = (c: ExportColumn<T>) => (c.align === 'center' ? 'c' : c.align === 'right' || (!c.align && isNumericFormat(c.format)) ? 'r' : '')
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS(b, false)}
.head { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 16px; border-bottom: 0.5px solid #e5e7eb; margin-bottom: 18px; }
.org { font-size: 17px; font-weight: 700; } .lines { color: #6b7280; font-size: 10px; line-height: 1.5; margin-top: 4px; }
.type { color: ${b}; font-size: 24px; font-weight: 800; text-align: right; letter-spacing: .02em; } .ref { text-align: right; font-weight: 700; margin-top: 2px; }
.blocks { display: flex; justify-content: space-between; margin-bottom: 18px; }
.lbl { color: #6b7280; font-size: 8.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; }
.to { font-size: 13px; font-weight: 700; margin-top: 4px; }
.meta td { border: 0; padding: 2px 0 2px 24px; background: none !important; } .meta td:first-child { color: #6b7280; } .meta td:last-child { font-weight: 700; text-align: right; }
.items th { background: #f3f4f6; color: #4b5563; font-size: 9px; }
.items tbody tr:nth-child(even) td { background: none; }
.totals { margin: 12px 0 0 auto; width: 240px; } .totals div { display: flex; justify-content: space-between; padding: 5px 10px; color: #4b5563; }
.totals .strong { background: ${b}; color: #fff; font-weight: 700; font-size: 12px; }
.notes { margin-top: 22px; } .notes p { margin: 4px 0 0; color: #374151; white-space: pre-wrap; }
.sigs { display: flex; gap: 30px; margin-top: 70px; } .sigs div { flex: 1; border-top: 0.75px solid #9ca3af; padding-top: 5px; color: #6b7280; font-size: 9px; }
.stamp { position: fixed; top: 38%; left: 0; right: 0; text-align: center; font-size: 110px; font-weight: 800; color: ${b}; opacity: .12; transform: rotate(-30deg); }
</style></head><body>
<div class="bar"></div>
${o.stamp ? `<div class="stamp">${esc(o.stamp.toUpperCase())}</div>` : ''}
<div class="head">
  <div><div class="org">${esc(o.from.name)}</div><div class="lines">${(o.from.lines ?? []).map(esc).join('<br>')}</div></div>
  <div><div class="type">${esc(o.docType.toUpperCase())}</div>${o.reference ? `<div class="ref">${esc(o.reference)}</div>` : ''}</div>
</div>
<div class="blocks">
  <div>${o.to ? `<div class="lbl">${esc(o.to.label ?? 'Bill to')}</div><div class="to">${esc(o.to.name)}</div><div class="lines">${(o.to.lines ?? []).map(esc).join('<br>')}</div>` : ''}</div>
  ${o.meta?.length ? `<table class="meta" style="width:auto">${o.meta.map((m) => `<tr><td>${esc(m.label)}</td><td>${esc(m.value)}</td></tr>`).join('')}</table>` : ''}
</div>
${o.items ? `<table class="items"><thead><tr>${cols.map((c) => `<th class="${align(c)}">${esc(c.header)}</th>`).join('')}</tr></thead>
<tbody>${o.items.rows.map((r) => `<tr>${cols.map((c) => `<td class="${align(c)}">${esc(displayValue(c.value(r), c.format, currency, locale))}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
${o.totals?.length ? `<div class="totals">${o.totals.map((t) => `<div class="${t.strong ? 'strong' : ''}"><span>${esc(t.label)}</span><span>${esc(t.value)}</span></div>`).join('')}</div>` : ''}
${o.notes ? `<div class="notes"><div class="lbl">Notes</div><p>${esc(o.notes)}</p></div>` : ''}
${o.signatures?.length ? `<div class="sigs">${o.signatures.map((s) => `<div>${esc(s)} — name, signature &amp; date</div>`).join('')}</div>` : ''}
<div class="foot"><span>${esc(o.footerText ?? `Generated ${generatedStamp(locale)}`)}</span><span></span></div>
</body></html>`
}

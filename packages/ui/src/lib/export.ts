/**
 * Excel (.xlsx) and PDF export for web.
 *
 * Excel comes from the shared writer in @thepoet21/core, so web and native produce
 * the same workbook. PDFs use jsPDF here (lazy-loaded); native renders the same
 * layout through the platform print engine.
 * Install for PDF:  npm i jspdf jspdf-autotable
 */
import {
  buildXlsx,
  displayValue,
  generatedStamp as stampFn,
  isNumericFormat,
  toNumber,
  XLSX_MIME,
  type DocumentPdfOptions,
  type ExportColumn,
  type ExportOptions,
} from '@thepoet21/core'

export type { ExportColumn, ExportFormat, ExportOptions, DocumentPdfOptions } from '@thepoet21/core'

function brandHex(fallback = '#4f46e5') {
  if (typeof document === 'undefined') return fallback
  const v = getComputedStyle(document.documentElement).getPropertyValue('--poet-primary').trim()
  return /^#([0-9a-f]{6})$/i.test(v) ? v : /^#([0-9a-f]{3})$/i.test(v) ? '#' + v.slice(1).split('').map((c) => c + c).join('') : fallback
}

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

function triggerDownload(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

const stamp = (locale: string) => stampFn(locale)

/** Writes a styled .xlsx: title block, branded header, number formats, frozen header, filters, totals. */
export async function exportExcel<T>(rows: T[], columns: ExportColumn<T>[], opts: ExportOptions) {
  const bytes = buildXlsx([{ rows, columns, name: opts.sheetName ?? opts.title, title: opts.title, subtitle: opts.subtitle }], {
    currency: opts.currency,
    locale: opts.locale,
    brandColor: opts.brandColor ?? brandHex(),
  })
  triggerDownload(new Blob([bytes as BlobPart], { type: XLSX_MIME }), `${opts.filename}.xlsx`)
}

/** Writes a print-ready PDF: title block, branded table header, zebra rows, totals, page numbers. */
export async function exportPdf<T>(rows: T[], columns: ExportColumn<T>[], opts: ExportOptions) {
  const [{ jsPDF }, at] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const autoTable = (at as unknown as { autoTable?: typeof at.default; default: typeof at.default }).autoTable ?? at.default
  const locale = opts.locale ?? 'en-GB'
  const currency = opts.currency ?? 'USD'
  const brand = hexToRgb(opts.brandColor ?? brandHex())
  const orientation = opts.orientation ?? (columns.length > 6 ? 'landscape' : 'portrait')
  const doc = new jsPDF({ orientation, unit: 'pt', format: 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const margin = 40

  let y = margin
  if (opts.title) {
    doc.setFillColor(...brand)
    doc.rect(0, 0, pageW, 6, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.setTextColor(17, 24, 39)
    doc.text(opts.title, margin, y + 8)
    y += 24
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(107, 114, 128)
    doc.text([opts.subtitle, `Generated ${stamp(locale)}  ·  ${rows.length} record${rows.length === 1 ? '' : 's'}`].filter(Boolean).join('  ·  '), margin, y)
    y += 16
  }

  const body = rows.map((row) => columns.map((c) => displayValue(c.value(row), c.format, currency, locale)))
  const hasTotals = columns.some((c) => c.total) && rows.length > 0
  const foot = hasTotals
    ? [
        columns.map((c, i) => {
          if (c.total) return displayValue(rows.reduce((s, row) => s + (toNumber(c.value(row)) ?? 0), 0), c.format ?? 'number', currency, locale)
          return i === 0 ? 'Total' : ''
        }),
      ]
    : undefined

  const columnStyles: Record<number, { halign: 'left' | 'right' | 'center' }> = {}
  columns.forEach((c, i) => {
    columnStyles[i] = { halign: c.align ?? (isNumericFormat(c.format) ? 'right' : 'left') }
  })

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, bottom: 40 },
    head: [columns.map((c) => c.header)],
    body,
    foot,
    showFoot: 'lastPage',
    theme: 'grid',
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 5, lineColor: [229, 231, 235], lineWidth: 0.5, textColor: [17, 24, 39], overflow: 'linebreak' },
    headStyles: { fillColor: brand, textColor: 255, fontStyle: 'bold', lineWidth: 0 },
    footStyles: { fillColor: [243, 244, 246], textColor: [17, 24, 39], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 249, 251] },
    columnStyles,
    didParseCell: (data) => {
      if (data.section === 'head' || data.section === 'foot') data.cell.styles.halign = columnStyles[data.column.index]?.halign ?? 'left'
    },
    didDrawPage: () => {
      const h = doc.internal.pageSize.getHeight()
      doc.setFontSize(8)
      doc.setTextColor(156, 163, 175)
      if (opts.footerText) doc.text(opts.footerText, margin, h - 20)
      const label = `Page ${doc.getCurrentPageInfo().pageNumber}`
      doc.text(label, pageW - margin - doc.getTextWidth(label), h - 20)
    },
  })

  doc.save(`${opts.filename}.pdf`)
}


/** Single-record document PDF (invoice, LPO, gate pass, payslip, receipt). */
export async function exportDocumentPdf<T>(o: DocumentPdfOptions<T>) {
  const [{ jsPDF }, at] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const autoTable = (at as unknown as { autoTable?: typeof at.default; default: typeof at.default }).autoTable ?? at.default
  const locale = o.locale ?? 'en-GB'
  const currency = o.currency ?? 'USD'
  const brand = hexToRgb(o.brandColor ?? brandHex())
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const m = 44

  doc.setFillColor(...brand)
  doc.rect(0, 0, W, 8, 'F')

  // Issuer (left) and document type (right)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.setTextColor(17, 24, 39)
  doc.text(o.from.name, m, 52)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(107, 114, 128)
  ;(o.from.lines ?? []).forEach((l, i) => doc.text(l, m, 68 + i * 12))

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(...brand)
  doc.text(o.docType.toUpperCase(), W - m, 54, { align: 'right' })
  if (o.reference) {
    doc.setFontSize(10)
    doc.setTextColor(17, 24, 39)
    doc.text(o.reference, W - m, 70, { align: 'right' })
  }

  let y = Math.max(68 + (o.from.lines?.length ?? 0) * 12, 84) + 22
  doc.setDrawColor(229, 231, 235)
  doc.line(m, y, W - m, y)
  y += 22

  // Recipient (left) and meta (right)
  const blockTop = y
  if (o.to) {
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(107, 114, 128)
    doc.text((o.to.label ?? 'Bill to').toUpperCase(), m, y)
    doc.setFontSize(11)
    doc.setTextColor(17, 24, 39)
    doc.text(o.to.name, m, y + 16)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(75, 85, 99)
    ;(o.to.lines ?? []).forEach((l, i) => doc.text(l, m, y + 30 + i * 12))
  }
  ;(o.meta ?? []).forEach((it, i) => {
    const yy = blockTop + i * 16
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(107, 114, 128)
    doc.text(it.label, W - m - 150, yy)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(17, 24, 39)
    doc.text(it.value, W - m, yy, { align: 'right' })
  })
  y = blockTop + Math.max(30 + (o.to?.lines?.length ?? 0) * 12, (o.meta?.length ?? 0) * 16) + 20

  if (o.items) {
    const cols = o.items.columns
    autoTable(doc, {
      startY: y,
      margin: { left: m, right: m, bottom: 60 },
      head: [cols.map((c) => c.header)],
      body: o.items.rows.map((r) => cols.map((c) => displayValue(c.value(r), c.format, currency, locale))),
      theme: 'plain',
      styles: { font: 'helvetica', fontSize: 9, cellPadding: { top: 7, bottom: 7, left: 6, right: 6 }, textColor: [17, 24, 39] },
      headStyles: { fillColor: [243, 244, 246], textColor: [75, 85, 99], fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { lineColor: [229, 231, 235], lineWidth: { bottom: 0.5 } as unknown as number },
      columnStyles: Object.fromEntries(cols.map((c, i) => [i, { halign: c.align ?? (isNumericFormat(c.format) ? 'right' : 'left') }])),
      didParseCell: (d) => {
        if (d.section === 'head') d.cell.styles.halign = cols[d.column.index]?.align ?? (isNumericFormat(cols[d.column.index]?.format) ? 'right' : 'left')
      },
    })
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 16
  }

  if (o.totals?.length) {
    o.totals.forEach((t) => {
      if (t.strong) {
        doc.setFillColor(...brand)
        doc.rect(W - m - 220, y - 12, 220, 22, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(10.5)
      } else {
        doc.setTextColor(75, 85, 99)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9.5)
      }
      doc.text(t.label, W - m - 210, y + 2)
      doc.text(t.value, W - m - 10, y + 2, { align: 'right' })
      y += t.strong ? 28 : 18
    })
  }

  if (o.notes) {
    y += 10
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.setTextColor(107, 114, 128)
    doc.text('NOTES', m, y)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(55, 65, 81)
    const lines = doc.splitTextToSize(o.notes, W - m * 2)
    doc.text(lines, m, y + 14)
    y += 14 + lines.length * 12
  }

  if (o.signatures?.length) {
    const sy = Math.max(y + 50, H - 120)
    const w = (W - m * 2 - (o.signatures.length - 1) * 30) / o.signatures.length
    o.signatures.forEach((s, i) => {
      const x = m + i * (w + 30)
      doc.setDrawColor(156, 163, 175)
      doc.line(x, sy, x + w, sy)
      doc.setFontSize(8.5)
      doc.setTextColor(107, 114, 128)
      doc.text(`${s} — name, signature & date`, x, sy + 13)
    })
  }

  if (o.stamp) {
    doc.saveGraphicsState()
    const g = (doc as unknown as { GState: new (o: { opacity: number }) => unknown }).GState
    doc.setGState(new g({ opacity: 0.12 }) as never)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(90)
    doc.setTextColor(...brand)
    doc.text(o.stamp.toUpperCase(), W / 2, H / 2, { align: 'center', angle: 30 })
    doc.restoreGraphicsState()
  }

  doc.setFontSize(8)
  doc.setTextColor(156, 163, 175)
  doc.text(o.footerText ?? `Generated ${stamp(locale)}`, m, H - 24)

  doc.save(`${o.filename}.pdf`)
}

/** One entry point: `exportRows('xlsx' | 'pdf', rows, columns, opts)`. */
export function exportRows<T>(format: 'xlsx' | 'pdf', rows: T[], columns: ExportColumn<T>[], opts: ExportOptions) {
  return format === 'xlsx' ? exportExcel(rows, columns, opts) : exportPdf(rows, columns, opts)
}

/**
 * Minimal styled XLSX writer (Office Open XML + zip). Pure JS, so the same file
 * comes out on web, Node, and React Native. Features: title block, branded
 * header row, zebra rows, number/currency/percent/date formats, frozen header,
 * auto-filter, column widths, SUM totals row.
 */
import { strToU8, zipSync } from 'fflate'
import { displayValue, generatedStamp, isNumericFormat, toDate, toNumber, type ExportColumn, type ExportFormat, type ExportOptions } from './model'

const FORMATS: ExportFormat[] = ['text', 'number', 'integer', 'money', 'percent', 'date']
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
const colName = (i: number) => {
  let s = ''
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s
  return s
}
const argb = (hex: string) => 'FF' + hex.replace('#', '').toUpperCase().padStart(6, '0').slice(0, 6)
const excelSerial = (d: Date) => (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1899, 11, 30)) / 86400000

/* style indexes in cellXfs */
const X = {
  title: 1,
  subtitle: 2,
  headLeft: 3,
  headRight: 4,
  body: (f: number, zebra: boolean) => 5 + f * 2 + (zebra ? 1 : 0),
  total: (f: number) => 17 + f,
}

function stylesXml(brand: string, currency: string) {
  const numFmtId = (f: ExportFormat) => ({ text: 0, number: 4, integer: 3, money: 164, percent: 165, date: 166 })[f]
  const align = (f: ExportFormat) => (isNumericFormat(f) ? 'right' : 'left')
  const xf = (numFmt: number, font: number, fill: number, border: number, h: string, v = 'top') =>
    `<xf numFmtId="${numFmt}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${h}" vertical="${v}"/></xf>`
  const xfs = [
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>',
    xf(0, 3, 0, 0, 'left', 'center'),
    xf(0, 4, 0, 0, 'left', 'center'),
    xf(0, 1, 2, 1, 'left', 'center'),
    xf(0, 1, 2, 1, 'right', 'center'),
  ]
  for (const f of FORMATS) xfs.push(xf(numFmtId(f), 0, 0, 0, align(f)), xf(numFmtId(f), 0, 3, 0, align(f)))
  for (const f of FORMATS) xfs.push(xf(numFmtId(f), 2, 0, 2, align(f)))
  const cur = esc(currency.replace(/"/g, ''))
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3"><numFmt numFmtId="164" formatCode="&quot;${cur} &quot;#,##0.00"/><numFmt numFmtId="165" formatCode="0.0%"/><numFmt numFmtId="166" formatCode="dd mmm yyyy"/></numFmts>
<fonts count="5">
<font><sz val="11"/><color rgb="FF111827"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FF111827"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="14"/><color rgb="${argb(brand)}"/><name val="Calibri"/><family val="2"/></font>
<font><sz val="10"/><color rgb="FF6B7280"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="4">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="${argb(brand)}"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF6F7F9"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="3">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left/><right/><top/><bottom style="thin"><color rgb="${argb(brand)}"/></bottom><diagonal/></border>
<border><left/><right/><top style="medium"><color rgb="FF111827"/></top><bottom/><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`
}

export interface XlsxSheet<T> {
  rows: T[]
  columns: ExportColumn<T>[]
  /** Sheet tab name (max 31 chars). */
  name?: string
  title?: string
  subtitle?: string
}

function sheetXml<T>(sheet: XlsxSheet<T>, currency: string, locale: string) {
  const { rows, columns } = sheet
  const nCols = Math.max(1, columns.length)
  const lastCol = colName(nCols - 1)
  const out: string[] = []
  const merges: string[] = []
  let r = 1

  const strCell = (ref: string, s: string, style: number) => `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${esc(s)}</t></is></c>`

  if (sheet.title) {
    out.push(`<row r="${r}" ht="22" customHeight="1">${strCell(`A${r}`, sheet.title, X.title)}</row>`)
    if (nCols > 1) merges.push(`A${r}:${lastCol}${r}`)
    r++
    const sub = [sheet.subtitle, `Generated ${generatedStamp(locale)}`].filter(Boolean).join('  ·  ')
    out.push(`<row r="${r}">${strCell(`A${r}`, sub, X.subtitle)}</row>`)
    if (nCols > 1) merges.push(`A${r}:${lastCol}${r}`)
    r += 2
  }

  const headerRow = r
  out.push(
    `<row r="${r}" ht="22" customHeight="1">${columns
      .map((c, i) => strCell(`${colName(i)}${r}`, c.header, isNumericFormat(c.format) ? X.headRight : X.headLeft))
      .join('')}</row>`,
  )
  r++

  rows.forEach((row, ri) => {
    const cells = columns.map((c, i) => {
      const ref = `${colName(i)}${r}`
      const f = c.format ?? 'text'
      const style = X.body(FORMATS.indexOf(f), ri % 2 === 1)
      const raw = c.value(row)
      if (raw == null || raw === '') return `<c r="${ref}" s="${style}"/>`
      if (isNumericFormat(f)) {
        const n = toNumber(raw)
        return n == null ? strCell(ref, String(raw), style) : `<c r="${ref}" s="${style}"><v>${n}</v></c>`
      }
      if (f === 'date') {
        const d = toDate(raw)
        return d ? `<c r="${ref}" s="${style}"><v>${excelSerial(d)}</v></c>` : strCell(ref, String(raw), style)
      }
      if (typeof raw === 'number') return `<c r="${ref}" s="${style}"><v>${raw}</v></c>`
      if (typeof raw === 'boolean') return `<c r="${ref}" s="${style}" t="b"><v>${raw ? 1 : 0}</v></c>`
      return strCell(ref, String(raw), style)
    })
    out.push(`<row r="${r}">${cells.join('')}</row>`)
    r++
  })

  if (rows.length && columns.some((c) => c.total)) {
    const cells = columns.map((c, i) => {
      const ref = `${colName(i)}${r}`
      const f = c.format ?? (c.total ? 'number' : 'text')
      const style = X.total(FORMATS.indexOf(f))
      if (c.total) return `<c r="${ref}" s="${style}"><f>SUM(${colName(i)}${headerRow + 1}:${colName(i)}${r - 1})</f></c>`
      return i === 0 ? strCell(ref, 'Total', X.total(0)) : `<c r="${ref}" s="${X.total(0)}"/>`
    })
    out.push(`<row r="${r}">${cells.join('')}</row>`)
  }

  const widths = columns.map((c) => {
    if (c.width) return c.width
    const longest = Math.max(c.header.length, ...rows.slice(0, 500).map((row) => displayValue(c.value(row), c.format, currency, locale).length))
    return Math.min(60, Math.max(10, longest + 3))
  })

  return {
    headerRow,
    xml: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="${headerRow}" topLeftCell="A${headerRow + 1}" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A${headerRow + 1}" sqref="A${headerRow + 1}"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>
<sheetData>${out.join('')}</sheetData>
<autoFilter ref="A${headerRow}:${lastCol}${headerRow}"/>
${merges.length ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : ''}
<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
<pageSetup orientation="${nCols > 6 ? 'landscape' : 'portrait'}" fitToWidth="1" fitToHeight="0"/>
</worksheet>`,
    lastCol,
  }
}

const sheetName = (n: string, i: number, used: Set<string>) => {
  let s = (n || `Sheet${i + 1}`).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31).trim() || `Sheet${i + 1}`
  while (used.has(s.toLowerCase())) s = `${s.slice(0, 28)} ${i + 1}`
  used.add(s.toLowerCase())
  return s
}

/** Builds an .xlsx workbook (one or more sheets) and returns its bytes. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function buildXlsx(sheets: XlsxSheet<any>[], opts: Pick<ExportOptions, 'currency' | 'locale' | 'brandColor'> = {}) {
  const currency = opts.currency ?? 'USD'
  const locale = opts.locale ?? 'en-GB'
  const brand = opts.brandColor ?? '#4f46e5'
  const used = new Set<string>()
  const built = sheets.map((s, i) => ({ ...sheetXml(s, currency, locale), name: sheetName(s.name ?? s.title ?? '', i, used) }))

  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
${built.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('\n')}
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`),
    '_rels/.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`),
    'docProps/core.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>${esc(sheets[0]?.title ?? 'Export')}</dc:title><dc:creator>thePoet21 UI</dc:creator>
<dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created>
</cp:coreProperties>`),
    'xl/workbook.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView/></bookViews>
<sheets>${built.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>
<definedNames>${built
      .map((s, i) => `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${esc(s.name.replace(/'/g, "''"))}'!$A$${s.headerRow}:$${s.lastCol}$${s.headerRow}</definedName>`)
      .join('')}</definedNames>
</workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${built.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('\n')}
<Relationship Id="rId${built.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`),
    'xl/styles.xml': strToU8(stylesXml(brand, currency)),
  }
  built.forEach((s, i) => (files[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(s.xml)))
  return zipSync(files, { level: 6 })
}

export const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

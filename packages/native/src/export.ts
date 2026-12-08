/**
 * Native export engine — import from '@thepoet21/native/export' and pass to
 * <PoetProvider exporter={poetExporter}>. Needs expo-file-system, expo-sharing
 * and expo-print (all in the Expo SDK: `npx expo install expo-file-system expo-sharing expo-print`).
 *
 * Excel uses the same writer as web (@thepoet21/core), so the workbook is identical.
 * PDFs use the same layouts, rendered by the platform print engine.
 * On Expo web, Excel downloads and PDFs open the print dialog.
 */
import { Platform } from 'react-native'
import * as FileSystem from 'expo-file-system'
import * as Print from 'expo-print'
import * as Sharing from 'expo-sharing'
import { buildXlsx, documentHtml, reportHtml, toBase64, XLSX_MIME, type DocumentPdfOptions, type ExportColumn, type ExportOptions } from '@thepoet21/core'
import type { PoetExporter } from './theme'

const safeName = (n: string) => n.replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(0, 80) || 'export'

async function writeAndShare(bytes: Uint8Array, filename: string, mimeType: string, uti?: string) {
  if (Platform.OS === 'web') {
    const blob = new Blob([bytes] as never, { type: mimeType } as never)
    const url = URL.createObjectURL(blob)
    const doc = (globalThis as unknown as { document: { createElement: (t: string) => { href: string; download: string; click: () => void } } }).document
    const a = doc.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    return
  }
  // New expo-file-system API (SDK 54+), with the legacy API as a fallback.
  const fs = FileSystem as unknown as {
    File?: new (...parts: unknown[]) => { uri: string; write: (data: Uint8Array | string) => void; create?: (o?: object) => void; exists?: boolean; delete?: () => void }
    Paths?: { cache: unknown }
    cacheDirectory?: string
    writeAsStringAsync?: (uri: string, data: string, o: { encoding: string }) => Promise<void>
  }
  let uri: string
  if (fs.File && fs.Paths) {
    const file = new fs.File(fs.Paths.cache, filename)
    if (file.exists) file.delete?.()
    file.create?.()
    file.write(bytes)
    uri = file.uri
  } else {
    const legacy = (await import('expo-file-system/legacy')) as unknown as { cacheDirectory: string; writeAsStringAsync: (u: string, d: string, o: { encoding: string }) => Promise<void> }
    uri = `${legacy.cacheDirectory}${filename}`
    await legacy.writeAsStringAsync(uri, toBase64(bytes), { encoding: 'base64' })
  }
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType, UTI: uti, dialogTitle: filename })
}

async function sharePdf(html: string, filename: string, landscape: boolean) {
  if (Platform.OS === 'web') {
    await Print.printAsync({ html })
    return
  }
  const { uri } = await Print.printToFileAsync({ html, width: landscape ? 842 : 595, height: landscape ? 595 : 842 })
  // Give the file a meaningful name before sharing.
  let shareUri = uri
  try {
    const fs = FileSystem as unknown as { File?: new (...p: unknown[]) => { uri: string; move: (to: unknown) => void; exists?: boolean; delete?: () => void }; Paths?: { cache: unknown } }
    if (fs.File && fs.Paths) {
      const target = new fs.File(fs.Paths.cache, filename)
      if (target.exists) target.delete?.()
      const src = new fs.File(uri)
      src.move(target)
      shareUri = src.uri
    }
  } catch {
    /* keep the generated name */
  }
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(shareUri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: filename })
}

export const poetExporter: PoetExporter = {
  async excel<T>(rows: T[], columns: ExportColumn<T>[], opts: ExportOptions) {
    const bytes = buildXlsx([{ rows, columns, name: opts.sheetName ?? opts.title, title: opts.title, subtitle: opts.subtitle }], opts)
    await writeAndShare(bytes, `${safeName(opts.filename)}.xlsx`, XLSX_MIME, 'org.openxmlformats.spreadsheetml.sheet')
  },
  async pdf<T>(rows: T[], columns: ExportColumn<T>[], opts: ExportOptions) {
    const landscape = (opts.orientation ?? (columns.length > 6 ? 'landscape' : 'portrait')) === 'landscape'
    await sharePdf(reportHtml(rows, columns, { brandColor: opts.brandColor ?? '#4f46e5', ...opts }), `${safeName(opts.filename)}.pdf`, landscape)
  },
  async document<T>(o: DocumentPdfOptions<T>) {
    await sharePdf(documentHtml({ brandColor: o.brandColor ?? '#4f46e5', ...o }), `${safeName(o.filename)}.pdf`, false)
  },
}

export { exportRowsNative as exportRows }
function exportRowsNative<T>(format: 'xlsx' | 'pdf', rows: T[], columns: ExportColumn<T>[], opts: ExportOptions) {
  return format === 'xlsx' ? poetExporter.excel(rows, columns, opts) : poetExporter.pdf(rows, columns, opts)
}

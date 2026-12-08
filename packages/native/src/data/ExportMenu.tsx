import { useState } from 'react'
import type { DocumentPdfOptions, ExportColumn, ExportOptions } from '@thepoet21/core'
import { Button, IconButton, type ButtonProps } from '../Button'
import { Menu } from '../overlay/Menu'
import { toast } from '../overlay/Toast'
import { usePoet, type PoetExporter } from '../theme'

export type ExportKind = 'xlsx' | 'pdf'

export interface ExportMenuProps<T> {
  rows?: T[] | (() => T[] | Promise<T[]>)
  columns?: ExportColumn<T>[]
  options: ExportOptions
  formats?: ExportKind[]
  /** Take over export (e.g. server-generated file). */
  onExport?: (format: ExportKind) => Promise<unknown> | unknown
  label?: string
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  iconOnly?: boolean
}

/** Runs an export with the app's exporter, with toasts for success/failure. */
export function useExport() {
  const { exporter, tokens } = usePoet()
  return async (kind: ExportKind | 'document', run: (ex: PoetExporter, brand: string) => Promise<void>) => {
    if (!exporter) {
      toast.error({ title: 'Export not set up', description: "Pass exporter={poetExporter} (from '@thepoet21/native/export') to PoetProvider." })
      return
    }
    try {
      await run(exporter, tokens.color.primary)
    } catch (e) {
      toast.error({ title: 'Export failed', description: e instanceof Error ? e.message : String(e) })
    }
    return kind
  }
}

/** Export ▾ — Excel workbook or PDF, opened in the system share sheet. */
export function ExportMenu<T>({ rows, columns, options, formats = ['xlsx', 'pdf'], onExport, label = 'Export', variant = 'outline', size = 'md', iconOnly }: ExportMenuProps<T>) {
  const [busy, setBusy] = useState(false)
  const runExport = useExport()
  const go = async (f: ExportKind) => {
    setBusy(true)
    try {
      if (onExport) await onExport(f)
      else if (rows && columns) {
        const data = typeof rows === 'function' ? await rows() : rows
        if (!data.length) return toast.warning('Nothing to export')
        await runExport(f, (ex, brand) => (f === 'xlsx' ? ex.excel(data, columns, { brandColor: brand, ...options }) : ex.pdf(data, columns, { brandColor: brand, ...options })))
      }
    } finally {
      setBusy(false)
    }
  }
  const trigger = iconOnly ? <IconButton icon="download" label={label} variant={variant} size={size} loading={busy} /> : <Button icon="download" variant={variant} size={size} loading={busy}>{label}</Button>
  return (
    <Menu
      trigger={trigger}
      title={label}
      items={formats.map((f) => ({ label: f === 'xlsx' ? 'Excel workbook' : 'PDF document', hint: f === 'xlsx' ? '.xlsx' : '.pdf', icon: f === 'xlsx' ? 'file-sheet' : 'file-pdf', onSelect: () => go(f) }))}
    />
  )
}

/** Hook for single-record PDFs (invoice, LPO, payslip): `const pdf = useDocumentPdf(); pdf({...})`. */
export function useDocumentPdf() {
  const runExport = useExport()
  return <T,>(o: DocumentPdfOptions<T>) => runExport('document', (ex, brand) => ex.document({ brandColor: brand, ...o }))
}

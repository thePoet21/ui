import { useState } from 'react'
import { DownloadIcon, FilePdfIcon, FileSheetIcon } from '../../icons'
import { exportExcel, exportPdf, type ExportColumn, type ExportOptions } from '../../lib/export'
import { Button, type ButtonProps } from '../Button'
import { Menu } from '../Menu'
import { toast } from '../overlay/Toast'

export type ExportKind = 'xlsx' | 'pdf'

export interface ExportMenuProps<T> {
  /** Rows to export (client side). Omit when using `onExport`. */
  rows?: T[] | (() => T[] | Promise<T[]>)
  columns?: ExportColumn<T>[]
  options: ExportOptions
  formats?: ExportKind[]
  /** Take over export entirely (e.g. ask the server for a generated file). */
  onExport?: (format: ExportKind) => Promise<unknown> | unknown
  label?: string
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
}

const LABEL: Record<ExportKind, { label: string; hint: string }> = {
  xlsx: { label: 'Excel workbook', hint: '.xlsx' },
  pdf: { label: 'PDF document', hint: '.pdf' },
}

/** "Export ▾" button offering Excel and PDF. */
export function ExportMenu<T>({ rows, columns, options, formats = ['xlsx', 'pdf'], onExport, label = 'Export', variant = 'outline', size = 'md' }: ExportMenuProps<T>) {
  const [busy, setBusy] = useState(false)
  const run = async (f: ExportKind) => {
    setBusy(true)
    try {
      if (onExport) await onExport(f)
      else if (rows && columns) {
        const data = typeof rows === 'function' ? await rows() : rows
        if (!data.length) {
          toast.warning('Nothing to export')
          return
        }
        await (f === 'xlsx' ? exportExcel(data, columns, options) : exportPdf(data, columns, options))
        toast.success({ title: 'Export ready', description: `${options.filename}.${f}` })
      }
    } catch (e) {
      console.error(e)
      const missing = e instanceof Error && /Failed to (fetch|resolve)|Cannot find module|dynamically imported/i.test(e.message)
      toast.error({
        title: 'Export failed',
        description: missing ? 'Install the export libraries: npm i exceljs jspdf jspdf-autotable' : e instanceof Error ? e.message : String(e),
      })
    } finally {
      setBusy(false)
    }
  }
  if (formats.length === 1) {
    return (
      <Button variant={variant} size={size} icon={DownloadIcon} loading={busy} onClick={() => run(formats[0])}>
        {label} {LABEL[formats[0]].hint}
      </Button>
    )
  }
  return (
    <Menu
      trigger={
        <Button variant={variant} size={size} icon={DownloadIcon} loading={busy}>
          {label}
        </Button>
      }
      items={formats.map((f) => ({ label: LABEL[f].label, hint: LABEL[f].hint, icon: f === 'xlsx' ? FileSheetIcon : FilePdfIcon, onSelect: () => run(f) }))}
    />
  )
}

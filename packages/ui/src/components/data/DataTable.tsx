import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useDebounced } from '../../lib/hooks'
import type { ExportColumn, ExportFormat, ExportOptions } from '../../lib/export'
import { ArrowDown, ArrowUp, ChevronsUpDown, ColumnsIcon, MoreH, SearchIcon } from '../../icons'
import { IconButton } from '../Button'
import { Checkbox, Input } from '../form/Inputs'
import { EmptyState, Skeleton } from '../Feedback'
import { Menu, type MenuEntry } from '../Menu'
import { Pagination } from '../Navigation'
import { ExportMenu, type ExportKind } from './ExportMenu'

export type SortDir = 'asc' | 'desc'
export interface SortState {
  key: string
  dir: SortDir
}

export interface Column<T> {
  key: string
  header: ReactNode
  /** Raw value used for sorting, searching and export. Defaults to row[key]. */
  accessor?: (row: T) => unknown
  /** Custom cell rendering. Defaults to the accessor value. */
  cell?: (row: T) => ReactNode
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  width?: string
  /** Let long text wrap (cells don't wrap by default; the table scrolls sideways). */
  wrap?: boolean
  /** Hide on small screens. */
  hideBelow?: 'sm' | 'md' | 'lg'
  /** Hidden until the user turns it on in the Columns menu. */
  defaultHidden?: boolean
  /** Export settings; `false` leaves the column out of Excel/PDF. */
  export?: false | { header?: string; format?: ExportFormat; total?: boolean; value?: (row: T) => unknown }
  className?: string
}

export interface ServerState {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (n: number) => void
  sort?: SortState | null
  onSortChange?: (s: SortState | null) => void
  search?: string
  onSearchChange?: (q: string) => void
}

export interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string | number
  loading?: boolean
  /** Global search box (client mode searches every accessor). */
  searchable?: boolean
  searchPlaceholder?: string
  /** Filters/buttons rendered in the toolbar next to search. */
  toolbar?: ReactNode
  /** Rows per page in client mode (0 = no pagination). */
  pageSize?: number
  pageSizeOptions?: number[]
  defaultSort?: SortState
  selectable?: boolean
  onSelectionChange?: (rows: T[]) => void
  /** Shown above the table while rows are selected. */
  bulkActions?: (selected: T[], clear: () => void) => ReactNode
  rowActions?: (row: T) => MenuEntry[]
  onRowClick?: (row: T) => void
  /** Excel / PDF export of the filtered, sorted rows (all pages). */
  exportable?: ExportOptions & { formats?: ExportKind[]; onExport?: (format: ExportKind) => Promise<unknown> | unknown }
  /** Let users show/hide columns. */
  columnToggle?: boolean
  /** Server-side pagination/sort/search (e.g. Laravel paginator). */
  server?: ServerState
  empty?: ReactNode
  dense?: boolean
  stickyHeader?: boolean
  className?: string
}

const HIDE = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' }

function getValue<T>(row: T, col: Column<T>) {
  return col.accessor ? col.accessor(row) : (row as Record<string, unknown>)[col.key]
}

function compare(a: unknown, b: unknown) {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

/**
 * Full-featured table: search, sort, pagination, selection + bulk actions,
 * row action menus, column toggle and Excel/PDF export. Client or server mode.
 */
export function DataTable<T>({
  data,
  columns,
  rowKey,
  loading,
  searchable = true,
  searchPlaceholder = 'Search…',
  toolbar,
  pageSize: initialPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  defaultSort,
  selectable,
  onSelectionChange,
  bulkActions,
  rowActions,
  onRowClick,
  exportable,
  columnToggle = true,
  server,
  empty,
  dense,
  stickyHeader,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState(server?.search ?? '')
  const debounced = useDebounced(query, 250)
  const [sortState, setSortState] = useState<SortState | null>(defaultSort ?? null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [hidden, setHidden] = useState<Set<string>>(() => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.key)))
  const [selected, setSelected] = useState<Set<string | number>>(new Set())

  const sort = server ? (server.sort ?? null) : sortState
  const setSort = (s: SortState | null) => (server ? server.onSortChange?.(s) : setSortState(s))

  useEffect(() => {
    if (server) server.onSearchChange?.(debounced)
    else setPage(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  const visibleCols = columns.filter((c) => !hidden.has(c.key))

  // Client-side pipeline: search → sort (all rows) → page.
  const processed = useMemo(() => {
    if (server) return data
    let rows = data
    const q = debounced.trim().toLowerCase()
    if (q) rows = rows.filter((r) => columns.some((c) => String(getValue(r, c) ?? '').toLowerCase().includes(q)))
    if (sort) {
      const col = columns.find((c) => c.key === sort.key)
      if (col) rows = [...rows].sort((a, b) => compare(getValue(a, col), getValue(b, col)) * (sort.dir === 'asc' ? 1 : -1))
    }
    return rows
  }, [data, columns, debounced, sort, server])

  const total = server ? server.total : processed.length
  const effSize = server ? server.pageSize : pageSize
  const curPage = server ? server.page : page
  const pageCount = effSize ? Math.max(1, Math.ceil(total / effSize)) : 1
  const pageRows = server || !effSize ? processed : processed.slice((curPage - 1) * effSize, curPage * effSize)

  useEffect(() => {
    if (!server && page > pageCount) setPage(pageCount)
  }, [page, pageCount, server])

  const selectedRows = useMemo(() => data.filter((r) => selected.has(rowKey(r))), [data, selected, rowKey])
  useEffect(() => onSelectionChange?.(selectedRows), [selectedRows, onSelectionChange])
  const pageKeys = pageRows.map(rowKey)
  const allOnPage = pageKeys.length > 0 && pageKeys.every((k) => selected.has(k))
  const someOnPage = pageKeys.some((k) => selected.has(k))
  const clear = () => setSelected(new Set())

  const toggleSort = (key: string) => {
    if (!sort || sort.key !== key) setSort({ key, dir: 'asc' })
    else if (sort.dir === 'asc') setSort({ key, dir: 'desc' })
    else setSort(null)
  }

  const exportColumns: ExportColumn<T>[] = visibleCols
    .filter((c) => c.export !== false)
    .map((c) => {
      const e = c.export || {}
      return {
        header: e.header ?? (typeof c.header === 'string' ? c.header : c.key),
        value: e.value ?? ((r: T) => getValue(r, c)),
        format: e.format,
        total: e.total,
        align: c.align,
      }
    })

  const cellPad = dense ? 'px-3 py-2' : 'px-4 py-3'

  return (
    <div className={cn('overflow-hidden rounded-card border border-line bg-surface shadow-xs', className)}>
      {(searchable || toolbar || exportable || columnToggle) && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
          {searchable && (
            <Input
              icon={SearchIcon}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onClear={() => setQuery('')}
              placeholder={searchPlaceholder}
              aria-label="Search table"
              className="w-full sm:w-72"
            />
          )}
          {toolbar}
          <div className="ml-auto flex items-center gap-2">
            {columnToggle && (
              <Menu
                trigger={<IconButton icon={ColumnsIcon} label="Columns" variant="outline" />}
                items={[]}
                width="w-56"
              >
                <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Columns</p>
                <div className="max-h-72 overflow-y-auto p-1">
                  {columns.map((c) => (
                    <div key={c.key} className="rounded px-1.5 py-1.5 hover:bg-subtle">
                      <Checkbox
                        label={typeof c.header === 'string' ? c.header : c.key}
                        checked={!hidden.has(c.key)}
                        disabled={!hidden.has(c.key) && visibleCols.length === 1}
                        onChange={() =>
                          setHidden((h) => {
                            const n = new Set(h)
                            if (n.has(c.key)) n.delete(c.key)
                            else n.add(c.key)
                            return n
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </Menu>
            )}
            {exportable && (
              <ExportMenu
                rows={() => (server ? data : processed)}
                columns={exportColumns}
                options={exportable}
                formats={exportable.formats}
                onExport={exportable.onExport}
              />
            )}
          </div>
        </div>
      )}

      {selectable && selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line bg-primary/6 px-4 py-2.5 text-sm animate-kiln-fade">
          <span className="font-semibold text-fg">{selected.size} selected</span>
          <button type="button" onClick={clear} className="text-xs font-semibold text-primary-ink hover:underline">
            Clear
          </button>
          <div className="ml-auto flex flex-wrap items-center gap-2">{bulkActions?.(selectedRows, clear)}</div>
        </div>
      )}

      <div className={cn('kiln-scroll overflow-x-auto', stickyHeader && 'max-h-[70vh] overflow-y-auto')}>
        <table className="w-full border-collapse text-sm">
          <thead className={cn('bg-subtle/70 text-left', stickyHeader && 'sticky top-0 z-10 backdrop-blur')}>
            <tr>
              {selectable && (
                <th className="w-10 border-b border-line px-4 py-2.5">
                  <Checkbox
                    aria-label="Select all on this page"
                    checked={allOnPage}
                    indeterminate={!allOnPage && someOnPage}
                    onChange={() =>
                      setSelected((s) => {
                        const n = new Set(s)
                        if (allOnPage) pageKeys.forEach((k) => n.delete(k))
                        else pageKeys.forEach((k) => n.add(k))
                        return n
                      })
                    }
                  />
                </th>
              )}
              {visibleCols.map((c) => {
                const active = sort?.key === c.key
                return (
                  <th
                    key={c.key}
                    scope="col"
                    style={{ width: c.width }}
                    aria-sort={active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn(
                      'whitespace-nowrap border-b border-line text-[11px] font-semibold uppercase tracking-wider text-muted',
                      dense ? 'px-3 py-2' : 'px-4 py-2.5',
                      c.align === 'right' && 'text-right',
                      c.align === 'center' && 'text-center',
                      c.hideBelow && HIDE[c.hideBelow],
                    )}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(c.key)}
                        className={cn('kiln-focus -mx-1 inline-flex items-center gap-1 rounded px-1 uppercase hover:text-fg', active && 'text-fg', c.align === 'right' && 'flex-row-reverse')}
                      >
                        {c.header}
                        {active ? sort!.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} /> : <ChevronsUpDown size={12} className="opacity-40" />}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                )
              })}
              {rowActions && <th className="w-12 border-b border-line" aria-label="Actions" />}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: Math.min(effSize || 5, 6) }, (_, i) => (
                <tr key={`sk${i}`}>
                  {selectable && <td className={cellPad} />}
                  {visibleCols.map((c) => (
                    <td key={c.key} className={cn(cellPad, 'border-b border-line', c.hideBelow && HIDE[c.hideBelow])}>
                      <Skeleton className="h-4 w-full max-w-[160px]" />
                    </td>
                  ))}
                  {rowActions && <td className="border-b border-line" />}
                </tr>
              ))}
            {!loading &&
              pageRows.map((row) => {
                const k = rowKey(row)
                const isSel = selected.has(k)
                return (
                  <tr
                    key={k}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn('group transition-colors', isSel ? 'bg-primary/5' : 'hover:bg-subtle/60', onRowClick && 'cursor-pointer')}
                  >
                    {selectable && (
                      <td className={cn(cellPad, 'border-b border-line')} onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          aria-label="Select row"
                          checked={isSel}
                          onChange={() =>
                            setSelected((s) => {
                              const n = new Set(s)
                              if (n.has(k)) n.delete(k)
                              else n.add(k)
                              return n
                            })
                          }
                        />
                      </td>
                    )}
                    {visibleCols.map((c) => (
                      <td
                        key={c.key}
                        className={cn(
                          cellPad,
                          'border-b border-line text-fg',
                          !c.wrap && 'whitespace-nowrap',
                          c.align === 'right' && 'text-right tabular-nums',
                          c.align === 'center' && 'text-center',
                          c.hideBelow && HIDE[c.hideBelow],
                          c.className,
                        )}
                      >
                        {c.cell ? c.cell(row) : String(getValue(row, c) ?? '—')}
                      </td>
                    ))}
                    {rowActions && (
                      <td className="border-b border-line pr-2 text-right" onClick={(e) => e.stopPropagation()}>
                        <Menu trigger={<IconButton icon={MoreH} label="Row actions" size="sm" />} items={rowActions(row)} />
                      </td>
                    )}
                  </tr>
                )
              })}
          </tbody>
        </table>
        {!loading && pageRows.length === 0 &&
          (empty ?? (
            <EmptyState
              compact
              title={debounced ? 'No matching records' : 'No records yet'}
              description={debounced ? `Nothing matches “${debounced}”. Try a different search.` : undefined}
            />
          ))}
      </div>

      {(effSize > 0 || server) && total > 0 && (
        <div className="border-t border-line px-4 py-3">
          <Pagination
            page={curPage}
            pageCount={pageCount}
            onChange={server ? server.onPageChange : setPage}
            total={total}
            pageSize={effSize}
            pageSizeOptions={pageSizeOptions}
            onPageSizeChange={
              server
                ? server.onPageSizeChange
                : (n) => {
                    setPageSize(n)
                    setPage(1)
                  }
            }
          />
        </div>
      )}
    </div>
  )
}

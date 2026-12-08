import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native'
import { alpha, displayValue, type ExportColumn, type ExportFormat, type ExportOptions } from '@thepoet21/core'
import { Button, IconButton } from '../Button'
import { EmptyState, Skeleton } from '../Feedback'
import { Checkbox, Input } from '../form/Field'
import { Icon } from '../Icon'
import { Pagination } from '../Navigation'
import { Menu, type MenuEntry } from '../overlay/Menu'
import { Text } from '../Text'
import { shadow, usePoet } from '../theme'
import { ExportMenu, type ExportKind } from './ExportMenu'

export type SortDir = 'asc' | 'desc'
export interface SortState {
  key: string
  dir: SortDir
}

/** Same column model as the web DataTable, plus native layout hints. */
export interface Column<T> {
  key: string
  header: string
  accessor?: (row: T) => unknown
  /** Custom cell content (a node: Text, StatusBadge…). Defaults to the formatted value. */
  cell?: (row: T) => ReactNode
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  /** Table-mode width in px (default 140). */
  width?: number
  /** Card mode: 'title' | 'subtitle' | 'badge' | 'meta' (default) | 'hidden'. */
  card?: 'title' | 'subtitle' | 'badge' | 'meta' | 'hidden'
  defaultHidden?: boolean
  /** Format used for display when no `cell` and for export. */
  format?: ExportFormat
  export?: false | { header?: string; format?: ExportFormat; total?: boolean; value?: (row: T) => unknown }
}

export interface ServerState {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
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
  searchable?: boolean
  searchPlaceholder?: string
  /** Filters under the search (Chips, SelectMenu, DateRangePicker…). */
  toolbar?: ReactNode
  pageSize?: number
  defaultSort?: SortState
  selectable?: boolean
  bulkActions?: (selected: T[], clear: () => void) => ReactNode
  rowActions?: (row: T) => MenuEntry[]
  onRowPress?: (row: T) => void
  exportable?: ExportOptions & { formats?: ExportKind[]; onExport?: (format: ExportKind) => Promise<unknown> | unknown }
  /** auto = cards on phones, table on tablets/web (≥ 768px). */
  layout?: 'auto' | 'cards' | 'table'
  /** Replace the default card with your own. */
  renderCard?: (row: T, selected: boolean) => ReactNode
  server?: ServerState
  empty?: ReactNode
  currency?: string
  locale?: string
}

const getValue = <T,>(row: T, c: Column<T>) => (c.accessor ? c.accessor(row) : (row as Record<string, unknown>)[c.key])
const compare = (a: unknown, b: unknown) => {
  if (a == null && b == null) return 0
  if (a == null) return 1
  if (b == null) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

/**
 * Data table for native with the web table's power: search, sort, filters,
 * selection + bulk actions, row menus, pagination, column toggle, Excel/PDF.
 */
export function DataTable<T>({
  data,
  columns,
  rowKey,
  loading,
  searchable = true,
  searchPlaceholder = 'Search…',
  toolbar,
  pageSize = 20,
  defaultSort,
  selectable,
  bulkActions,
  rowActions,
  onRowPress,
  exportable,
  layout = 'auto',
  renderCard,
  server,
  empty,
  currency,
  locale,
}: DataTableProps<T>) {
  const { tokens: t, isDark } = usePoet()
  const c = t.color
  const { width } = useWindowDimensions()
  const mode = layout === 'auto' ? (width >= 768 ? 'table' : 'cards') : layout
  const [query, setQuery] = useState(server?.search ?? '')
  const [sortState, setSortState] = useState<SortState | null>(defaultSort ?? null)
  const [page, setPage] = useState(1)
  const [hidden, setHidden] = useState<Set<string>>(() => new Set(columns.filter((x) => x.defaultHidden).map((x) => x.key)))
  const [selected, setSelected] = useState<Set<string | number>>(new Set())
  const [selecting, setSelecting] = useState(false)

  const sort = server ? (server.sort ?? null) : sortState
  const setSort = (s: SortState | null) => (server ? server.onSortChange?.(s) : setSortState(s))

  useEffect(() => {
    const h = setTimeout(() => (server ? server.onSearchChange?.(query) : setPage(1)), 250)
    return () => clearTimeout(h)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const visible = columns.filter((x) => !hidden.has(x.key))
  const processed = useMemo(() => {
    if (server) return data
    let rows = data
    const q = query.trim().toLowerCase()
    if (q) rows = rows.filter((r) => columns.some((col) => String(getValue(r, col) ?? '').toLowerCase().includes(q)))
    if (sort) {
      const col = columns.find((x) => x.key === sort.key)
      if (col) rows = [...rows].sort((a, b) => compare(getValue(a, col), getValue(b, col)) * (sort.dir === 'asc' ? 1 : -1))
    }
    return rows
  }, [data, columns, query, sort, server])

  const total = server ? server.total : processed.length
  const size = server ? server.pageSize : pageSize
  const cur = server ? server.page : page
  const pageCount = Math.max(1, Math.ceil(total / size))
  const rows = server ? processed : processed.slice((cur - 1) * size, cur * size)
  useEffect(() => {
    if (!server && page > pageCount) setPage(pageCount)
  }, [page, pageCount, server])

  const selectedRows = data.filter((r) => selected.has(rowKey(r)))
  const clear = () => {
    setSelected(new Set())
    setSelecting(false)
  }
  const toggle = (k: string | number) =>
    setSelected((s) => {
      const n = new Set(s)
      if (n.has(k)) n.delete(k)
      else n.add(k)
      return n
    })

  const show = (row: T, col: Column<T>): ReactNode => {
    if (col.cell) return col.cell(row)
    const fmtd = displayValue(getValue(row, col), col.format ?? (col.export ? col.export.format : undefined), currency, locale)
    return <Text numeric={col.align === 'right'} numberOfLines={1} style={{ textAlign: col.align ?? 'left' }}>{fmtd || '—'}</Text>
  }

  const exportColumns: ExportColumn<T>[] = visible
    .filter((x) => x.export !== false)
    .map((x) => {
      const e = x.export || {}
      return { header: e.header ?? x.header, value: e.value ?? ((r: T) => getValue(r, x)), format: e.format ?? x.format, total: e.total, align: x.align }
    })

  const sortable = columns.filter((x) => x.sortable)
  const sortMenu: MenuEntry[] = sortable.length
    ? [
        {
          type: 'radio',
          label: 'Sort by',
          value: sort ? `${sort.key}:${sort.dir}` : '',
          onChange: (v: string) => {
            const [key, dir] = v.split(':')
            setSort(key ? { key, dir: dir as SortDir } : null)
          },
          options: [{ value: '', label: 'Default order' }, ...sortable.flatMap((x) => [{ value: `${x.key}:asc`, label: `${x.header} ↑` }, { value: `${x.key}:desc`, label: `${x.header} ↓` }])],
        },
      ]
    : []
  const columnMenu: MenuEntry[] = [
    { heading: 'Columns' },
    ...columns.map((x) => ({ type: 'checkbox' as const, label: x.header, checked: !hidden.has(x.key), disabled: !hidden.has(x.key) && visible.length === 1, onChange: () => setHidden((h) => { const n = new Set(h); if (n.has(x.key)) n.delete(x.key); else n.add(x.key); return n }) })),
  ]

  const titleCol = visible.find((x) => x.card === 'title') ?? visible[0]
  const subCol = visible.find((x) => x.card === 'subtitle')
  const badgeCol = visible.find((x) => x.card === 'badge')
  const metaCols = visible.filter((x) => x !== titleCol && x !== subCol && x !== badgeCol && x.card !== 'hidden')

  const toolbarRow = (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        {searchable && <Input icon="search" value={query} onChangeText={setQuery} onClear={() => setQuery('')} placeholder={searchPlaceholder} style={{ flex: 1 }} autoCorrect={false} />}
        {mode === 'cards' && sortable.length > 0 && <Menu trigger={<IconButton icon="chevrons-up-down" label="Sort" variant="outline" />} title="Sort" items={sortMenu} />}
        <Menu trigger={<IconButton icon="columns" label="Columns" variant="outline" />} title="Columns" items={columnMenu} />
        {exportable && <ExportMenu rows={() => (server ? data : processed)} columns={exportColumns} options={{ currency, locale, ...exportable }} formats={exportable.formats} onExport={exportable.onExport} iconOnly />}
      </View>
      {toolbar}
    </View>
  )

  const bulkBar = selectable && (selecting || selected.size > 0) && (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: 10, borderRadius: t.radius.box, backgroundColor: alpha(c.primary, 0.08), borderWidth: 1, borderColor: alpha(c.primary, 0.2) }}>
      <Text weight="semibold">{selected.size} selected</Text>
      <Button variant="link" size="sm" onPress={() => setSelected(new Set(rows.map(rowKey)))}>Select page</Button>
      <Button variant="link" size="sm" onPress={clear}>Done</Button>
      <View style={{ flex: 1 }} />
      {selected.size > 0 && bulkActions?.(selectedRows, clear)}
    </View>
  )

  const actionsBtn = (row: T) => rowActions && <Menu trigger={<IconButton icon="more" label="Row actions" size="sm" />} items={rowActions(row)} />

  let body: ReactNode
  if (loading) {
    body = (
      <View style={{ gap: 10 }}>
        {Array.from({ length: 4 }, (_, i) => (
          <View key={i} style={{ padding: 14, borderRadius: t.radius.card, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line, gap: 8 }}>
            <Skeleton width="50%" />
            <Skeleton width="80%" height={12} />
          </View>
        ))}
      </View>
    )
  } else if (!rows.length) {
    body = empty ?? <EmptyState compact title={query ? 'No matching records' : 'No records yet'} description={query ? `Nothing matches “${query}”.` : undefined} />
  } else if (mode === 'cards') {
    body = (
      <View style={{ gap: 10 }}>
        {rows.map((row) => {
          const k = rowKey(row)
          const isSel = selected.has(k)
          const press = () => (selecting ? toggle(k) : onRowPress?.(row))
          return (
            <Pressable
              key={k}
              onPress={press}
              onLongPress={selectable ? () => (setSelecting(true), toggle(k)) : undefined}
              accessibilityRole="button"
              accessibilityState={{ selected: isSel }}
              style={({ pressed }) => [{ borderRadius: t.radius.card, borderWidth: isSel ? 1.5 : 1, borderColor: isSel ? c.primary : c.line, backgroundColor: isSel ? alpha(c.primary, 0.05) : pressed ? c.subtle : c.surface, padding: 14 }, shadow(1, isDark)]}
            >
              {renderCard ? (
                renderCard(row, isSel)
              ) : (
                <View style={{ gap: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                    {selectable && selecting && <Checkbox checked={isSel} onChange={() => toggle(k)} />}
                    <View style={{ flex: 1, minWidth: 0 }}>
                      {titleCol && <Text variant="label" weight="semibold" numberOfLines={1}>{String(getValue(row, titleCol) ?? '')}</Text>}
                      {subCol && <View style={{ marginTop: 2 }}>{typeof subCol.cell === 'function' ? subCol.cell(row) : <Text variant="caption" tone="muted" numberOfLines={1}>{displayValue(getValue(row, subCol), subCol.format, currency, locale)}</Text>}</View>}
                    </View>
                    {badgeCol && show(row, badgeCol)}
                    {actionsBtn(row)}
                  </View>
                  {metaCols.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
                      {metaCols.map((col) => (
                        <View key={col.key} style={{ width: '50%', paddingRight: 8 }}>
                          <Text variant="overline" tone="muted">{col.header}</Text>
                          <View style={{ marginTop: 2 }}>{show(row, { ...col, align: 'left' })}</View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </Pressable>
          )
        })}
      </View>
    )
  } else {
    const w = (col: Column<T>) => col.width ?? 140
    body = (
      <View style={[{ borderRadius: t.radius.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, overflow: 'hidden' }, shadow(1, isDark)]}>
        <ScrollView horizontal>
          <View>
            <View style={{ flexDirection: 'row', backgroundColor: alpha(c.subtle, 0.8), borderBottomWidth: 1, borderBottomColor: c.line }}>
              {selectable && (
                <View style={{ width: 48, padding: 12 }}>
                  <Checkbox checked={rows.length > 0 && rows.every((r) => selected.has(rowKey(r)))} onChange={(v) => setSelected((s) => { const n = new Set(s); rows.forEach((r) => (v ? n.add(rowKey(r)) : n.delete(rowKey(r)))); return n })} />
                </View>
              )}
              {visible.map((col) => {
                const on = sort?.key === col.key
                return (
                  <Pressable
                    key={col.key}
                    disabled={!col.sortable}
                    onPress={() => setSort(!on ? { key: col.key, dir: 'asc' } : sort!.dir === 'asc' ? { key: col.key, dir: 'desc' } : null)}
                    accessibilityRole={col.sortable ? 'button' : undefined}
                    style={{ width: w(col), paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 4, justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start' }}
                  >
                    <Text variant="overline" style={{ color: on ? c.fg : c.muted }} numberOfLines={1}>{col.header}</Text>
                    {col.sortable && <Icon name={on ? (sort!.dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'chevrons-up-down'} size={12} color={on ? c.fg : alpha(c.muted, 0.6)} />}
                  </Pressable>
                )
              })}
              {rowActions && <View style={{ width: 52 }} />}
            </View>
            {rows.map((row, ri) => {
              const k = rowKey(row)
              const isSel = selected.has(k)
              return (
                <Pressable key={k} onPress={() => onRowPress?.(row)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', borderBottomWidth: ri < rows.length - 1 ? 1 : 0, borderBottomColor: c.line, backgroundColor: isSel ? alpha(c.primary, 0.06) : pressed ? c.subtle : 'transparent' })}>
                  {selectable && (
                    <View style={{ width: 48, padding: 12 }}>
                      <Checkbox checked={isSel} onChange={() => toggle(k)} />
                    </View>
                  )}
                  {visible.map((col) => (
                    <View key={col.key} style={{ width: w(col), paddingHorizontal: 12, paddingVertical: 12, alignItems: col.align === 'right' ? 'flex-end' : col.align === 'center' ? 'center' : 'flex-start' }}>
                      {show(row, col)}
                    </View>
                  ))}
                  {rowActions && <View style={{ width: 52, alignItems: 'center' }}>{actionsBtn(row)}</View>}
                </Pressable>
              )
            })}
          </View>
        </ScrollView>
      </View>
    )
  }

  return (
    <View style={{ gap: 12 }}>
      {toolbarRow}
      {bulkBar}
      {selectable && mode === 'cards' && !selecting && selected.size === 0 && rows.length > 0 && (
        <Text variant="caption" tone="muted">Long-press a row to select several.</Text>
      )}
      {body}
      {total > 0 && <Pagination page={cur} pageCount={pageCount} onChange={server ? server.onPageChange : setPage} total={total} pageSize={size} />}
    </View>
  )
}

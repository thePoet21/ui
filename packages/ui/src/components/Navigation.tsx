import { Fragment, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import { ChevronLeft, ChevronRight } from '../icons'
import { KLink } from '../theme/KilnProvider'
import { renderIcon, type IconLike } from './Button'

export interface TabItem<T extends string = string> {
  value: T
  label: ReactNode
  count?: number
  icon?: IconLike
  disabled?: boolean
}

export interface TabsProps<T extends string> {
  value: T
  onChange: (v: T) => void
  items: TabItem<T>[]
  variant?: 'underline' | 'pills' | 'segmented'
  className?: string
}

export function Tabs<T extends string>({ value, onChange, items, variant = 'underline', className }: TabsProps<T>) {
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const enabled = items.filter((t) => !t.disabled)
    const cur = enabled.findIndex((t) => t.value === items[i].value)
    const next = enabled[(cur + (e.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length]
    onChange(next.value)
    ;(e.currentTarget.parentElement?.querySelector(`[data-value="${next.value}"]`) as HTMLElement | null)?.focus()
  }
  return (
    <div
      role="tablist"
      className={cn(
        'no-scrollbar flex overflow-x-auto',
        variant === 'underline' && 'gap-1 border-b border-line',
        variant === 'pills' && 'gap-1.5',
        variant === 'segmented' && 'inline-flex gap-1 rounded-ctl bg-subtle p-1',
        className,
      )}
    >
      {items.map((t, i) => {
        const active = t.value === value
        return (
          <button
            key={t.value}
            type="button"
            role="tab"
            data-value={t.value}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            disabled={t.disabled}
            onKeyDown={(e) => onKey(e, i)}
            onClick={() => onChange(t.value)}
            className={cn(
              'kiln-focus inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold transition disabled:opacity-40',
              variant === 'underline' && ['-mb-px border-b-2 px-3 py-2.5', active ? 'border-primary text-primary-ink' : 'border-transparent text-muted hover:text-fg'],
              variant === 'pills' && ['rounded-full px-3.5 py-1.5', active ? 'bg-primary text-primary-fg' : 'text-muted hover:bg-subtle hover:text-fg'],
              variant === 'segmented' && ['rounded-[calc(var(--kiln-radius)-2px)] px-3 py-1.5', active ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg'],
            )}
          >
            {renderIcon(t.icon, 'size-4')}
            {t.label}
            {t.count != null && (
              <span className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none', active && variant === 'pills' ? 'bg-white/25' : 'bg-subtle text-muted', active && variant === 'underline' && 'bg-primary/10 text-primary-ink')}>
                {t.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export interface Crumb {
  label: ReactNode
  href?: string
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn('text-sm', className)}>
      <ol className="flex flex-wrap items-center gap-1.5 text-muted">
        {items.map((c, i) => (
          <Fragment key={i}>
            {i > 0 && <ChevronRight size={14} className="opacity-60" />}
            <li>
              {c.href && i < items.length - 1 ? (
                <KLink href={c.href} className="rounded hover:text-fg hover:underline">
                  {c.label}
                </KLink>
              ) : (
                <span aria-current={i === items.length - 1 ? 'page' : undefined} className={cn(i === items.length - 1 && 'font-medium text-fg')}>
                  {c.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  )
}

function pageList(page: number, pages: number): (number | '…')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  const set = new Set([1, pages, page, page - 1, page + 1])
  const list = [...set].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  list.forEach((p, i) => {
    if (i && p - (list[i - 1] as number) > 1) out.push('…')
    out.push(p)
  })
  return out
}

export interface PaginationProps {
  page: number
  pageCount: number
  onChange: (page: number) => void
  /** Show "Showing 11–20 of 245" when total + pageSize are given. */
  total?: number
  pageSize?: number
  pageSizeOptions?: number[]
  onPageSizeChange?: (n: number) => void
  className?: string
}

export function Pagination({ page, pageCount, onChange, total, pageSize, pageSizeOptions, onPageSizeChange, className }: PaginationProps) {
  const btn = 'kiln-focus grid h-8 min-w-8 place-items-center rounded-ctl px-2 text-sm font-medium transition disabled:opacity-40 disabled:pointer-events-none'
  const from = total && pageSize ? (page - 1) * pageSize + 1 : 0
  const to = total && pageSize ? Math.min(total, page * pageSize) : 0
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3 text-sm', className)}>
      <div className="flex items-center gap-3 text-muted">
        {total != null && pageSize ? (
          <span>
            {total === 0 ? 'No results' : (
              <>Showing <b className="font-semibold text-fg">{from}–{to}</b> of <b className="font-semibold text-fg">{total.toLocaleString()}</b></>
            )}
          </span>
        ) : null}
        {pageSizeOptions && onPageSizeChange && (
          <label className="flex items-center gap-1.5">
            <span className="sr-only sm:not-sr-only">Rows</span>
            <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))} className="kiln-field !min-h-8 !w-auto !py-1 !pl-2 !pr-7 text-xs">
              {pageSizeOptions.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      {pageCount > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <button type="button" className={cn(btn, 'hover:bg-subtle')} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
            <ChevronLeft size={16} />
          </button>
          {pageList(page, pageCount).map((p, i) =>
            p === '…' ? (
              <span key={`e${i}`} className="px-1 text-muted">…</span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onChange(p)}
                aria-current={p === page ? 'page' : undefined}
                className={cn(btn, p === page ? 'bg-primary text-primary-fg' : 'text-fg hover:bg-subtle')}
              >
                {p}
              </button>
            ),
          )}
          <button type="button" className={cn(btn, 'hover:bg-subtle')} disabled={page >= pageCount} onClick={() => onChange(page + 1)} aria-label="Next page">
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </div>
  )
}

export interface StepsProps {
  steps: { label: ReactNode; description?: ReactNode }[]
  current: number
  className?: string
}

/** Horizontal stepper for multi-step forms and approval flows. */
export function Steps({ steps, current, className }: StepsProps) {
  return (
    <ol className={cn('flex w-full items-start gap-2', className)}>
      {steps.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo'
        return (
          <li key={i} className="flex min-w-0 flex-1 flex-col gap-2">
            <span className={cn('h-1 rounded-full', state === 'todo' ? 'bg-line' : 'bg-primary')} />
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  'grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold',
                  state === 'done' && 'bg-primary text-primary-fg',
                  state === 'current' && 'bg-primary/15 text-primary-ink ring-1 ring-primary',
                  state === 'todo' && 'bg-subtle text-muted',
                )}
              >
                {i + 1}
              </span>
              <span className={cn('truncate text-xs font-semibold', state === 'todo' ? 'text-muted' : 'text-fg')}>{s.label}</span>
            </span>
            {s.description && <span className="hidden text-xs text-muted sm:block">{s.description}</span>}
          </li>
        )
      })}
    </ol>
  )
}

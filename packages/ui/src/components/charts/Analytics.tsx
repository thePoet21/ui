import { useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { TrendDown, TrendUp } from '../../icons'
import type { ExportColumn, ExportOptions } from '../../lib/export'
import { KLink } from '../../theme/PoetProvider'
import { renderIcon, type IconLike } from '../Button'
import { Tabs } from '../Navigation'
import { InfoTip } from '../Tooltip'
import { ExportMenu, type ExportKind } from '../data/ExportMenu'
import { Sparkline } from './Charts'

const TONES = {
  brand: { card: 'from-primary/[0.09] to-transparent border-l-primary', icon: 'bg-primary/12 text-primary-ink', spark: 'var(--poet-primary)' },
  green: { card: 'from-success/[0.10] to-transparent border-l-success', icon: 'bg-success/12 text-success-ink', spark: 'var(--poet-success)' },
  amber: { card: 'from-warning/[0.12] to-transparent border-l-warning', icon: 'bg-warning/15 text-warning-ink', spark: 'var(--poet-warning)' },
  blue: { card: 'from-info/[0.10] to-transparent border-l-info', icon: 'bg-info/12 text-info-ink', spark: 'var(--poet-info)' },
  red: { card: 'from-danger/[0.09] to-transparent border-l-danger', icon: 'bg-danger/10 text-danger-ink', spark: 'var(--poet-danger)' },
  slate: { card: 'from-subtle to-transparent border-l-muted/50', icon: 'bg-subtle text-muted', spark: 'var(--poet-muted)' },
  plain: { card: 'border-l-line', icon: 'bg-primary/10 text-primary-ink', spark: 'var(--poet-primary)' },
} as const

export type StatTone = keyof typeof TONES

export interface StatCardProps {
  label: ReactNode
  value: ReactNode
  /** One sub-line under the value ("3 awaiting approval"). */
  sub?: ReactNode
  icon?: IconLike
  tone?: StatTone
  /** Change vs previous period, as a fraction (0.12 = +12%). */
  delta?: number
  deltaLabel?: ReactNode
  /** Whether a rise is good (default) or bad (costs, overdue items). */
  goodWhen?: 'up' | 'down'
  /** Trend values drawn as a sparkline. */
  trend?: number[]
  info?: ReactNode
  href?: string
  className?: string
  size?: 'sm' | 'lg'
}

/** KPI tile: uppercase label, big value, delta chip, optional sparkline. Tinted with a coloured left accent. */
export function StatCard({ label, value, sub, icon, tone = 'brand', delta, deltaLabel = 'vs last period', goodWhen = 'up', trend, info, href, className, size = 'lg' }: StatCardProps) {
  const t = TONES[tone]
  const up = (delta ?? 0) >= 0
  const good = delta == null || delta === 0 ? null : up === (goodWhen === 'up')
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          {label}
          {info && <InfoTip>{info}</InfoTip>}
        </p>
        {icon && <span className={cn('grid size-8 shrink-0 place-items-center rounded-ctl', t.icon)}>{renderIcon(icon, 'size-4')}</span>}
      </div>
      <div className="mt-1 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className={cn('font-display font-semibold leading-tight tracking-tight text-fg tabular-nums', size === 'lg' ? 'text-2xl lg:text-[28px]' : 'text-xl')}>{value}</p>
          {delta != null && (
            <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold',
                  good === null ? 'bg-subtle text-muted' : good ? 'bg-success/12 text-success-ink' : 'bg-danger/10 text-danger-ink',
                )}
              >
                {up ? <TrendUp size={12} /> : <TrendDown size={12} />}
                {up ? '+' : ''}
                {(delta * 100).toFixed(Math.abs(delta) < 0.1 ? 1 : 0)}%
              </span>
              <span className="text-muted">{deltaLabel}</span>
            </p>
          )}
          {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
        </div>
        {trend && trend.length > 1 && <Sparkline values={trend} color={t.spark} className="w-24 shrink-0" />}
      </div>
    </>
  )
  const cls = cn(
    'block rounded-card border border-l-4 border-line bg-surface bg-gradient-to-br p-4 shadow-xs transition',
    t.card,
    href && 'hover:-translate-y-0.5 hover:shadow-md',
    className,
  )
  return href ? (
    <KLink href={href} className={cls}>
      {body}
    </KLink>
  ) : (
    <div className={cls}>{body}</div>
  )
}

/** Responsive KPI row. */
export function StatGrid({ children, columns = 4, className }: { children: ReactNode; columns?: 2 | 3 | 4 | 5; className?: string }) {
  const cols = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 xl:grid-cols-4', 5: 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5' }[columns]
  return <div className={cn('grid gap-4', cols, className)}>{children}</div>
}

export interface ChartCardProps<T> {
  title: ReactNode
  description?: ReactNode
  info?: ReactNode
  /** Period switcher etc. */
  action?: ReactNode
  /** Range tabs shortcut: [{value:'7d',label:'7 days'}…] */
  ranges?: { value: string; label: string }[]
  range?: string
  onRangeChange?: (v: string) => void
  children: ReactNode
  /** Enables a "Table" view of the same data (accessibility) and Excel/PDF export. */
  data?: T[]
  columns?: ExportColumn<T>[]
  exportOptions?: ExportOptions
  exportFormats?: ExportKind[]
  className?: string
}

/** Card wrapping a chart, with optional range tabs, chart/table toggle and export. */
export function ChartCard<T>({ title, description, info, action, ranges, range, onRangeChange, children, data, columns, exportOptions, exportFormats, className }: ChartCardProps<T>) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const canTable = !!(data && columns)
  return (
    <section className={cn('flex flex-col rounded-card border border-line bg-surface p-5 shadow-xs', className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="flex items-center gap-1 font-display text-[15px] font-semibold text-fg">
            {title}
            {info && <InfoTip>{info}</InfoTip>}
          </h3>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ranges && range && onRangeChange && <Tabs variant="segmented" value={range} onChange={onRangeChange} items={ranges} />}
          {canTable && (
            <Tabs
              variant="segmented"
              value={view}
              onChange={setView}
              items={[
                { value: 'chart', label: 'Chart' },
                { value: 'table', label: 'Table' },
              ]}
            />
          )}
          {canTable && exportOptions && <ExportMenu rows={data} columns={columns} options={exportOptions} formats={exportFormats} size="sm" />}
          {action}
        </div>
      </div>
      <div className="min-h-0 flex-1">
        {view === 'chart' || !canTable ? (
          children
        ) : (
          <div className="poet-scroll max-h-80 overflow-auto rounded-box border border-line">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-subtle text-left">
                <tr>
                  {columns!.map((c) => (
                    <th key={c.header} className={cn('px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted', c.format && c.format !== 'text' && c.format !== 'date' && 'text-right')}>
                      {c.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data!.map((row, i) => (
                  <tr key={i} className="border-t border-line">
                    {columns!.map((c) => {
                      const v = c.value(row)
                      const numeric = c.format && c.format !== 'text' && c.format !== 'date'
                      return (
                        <td key={c.header} className={cn('px-3 py-2 text-fg', numeric && 'text-right tabular-nums')}>
                          {typeof v === 'number' ? v.toLocaleString() : String(v ?? '')}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}

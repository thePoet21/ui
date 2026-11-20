import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  Area,
  AreaChart as RAreaChart,
  Bar,
  BarChart as RBarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart as RLineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { cn } from '../../lib/cn'
import { fmt } from '../../lib/format'
import { useKilnOptional } from '../../theme/KilnProvider'

/* ------------------------------------------------------------------ */
/* Theme colours, read from the CSS variables after the theme applies.  */

export interface ChartColors {
  series: string[]
  grid: string
  axis: string
  surface: string
  fg: string
  muted: string
  primary: string
}

const FALLBACK: ChartColors = {
  series: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'],
  grid: '#e5e7eb',
  axis: '#6b7280',
  surface: '#ffffff',
  fg: '#111827',
  muted: '#6b7280',
  primary: '#4f46e5',
}

export function useChartColors(): ChartColors {
  const kiln = useKilnOptional()
  const [colors, setColors] = useState<ChartColors>(FALLBACK)
  useEffect(() => {
    // Passive effect: runs after KilnProvider's layout effect has written the variables.
    const s = getComputedStyle(document.documentElement)
    const v = (n: string, f: string) => s.getPropertyValue(n).trim() || f
    setColors({
      series: FALLBACK.series.map((f, i) => v(`--kiln-viz-${i + 1}`, f)),
      grid: v('--kiln-viz-grid', FALLBACK.grid),
      axis: v('--kiln-viz-axis', FALLBACK.axis),
      surface: v('--kiln-surface', FALLBACK.surface),
      fg: v('--kiln-fg', FALLBACK.fg),
      muted: v('--kiln-muted', FALLBACK.muted),
      primary: v('--kiln-primary', FALLBACK.primary),
    })
  }, [kiln?.theme, kiln?.isDark])
  return colors
}

export interface Series {
  key: string
  label: string
  /** Override colour. Default: palette slot by position (fixed order, never cycled). */
  color?: string
}

type ValueFormat = (n: number) => string
const defaultFormat: ValueFormat = (n) => fmt.compact(n)

/* ------------------------------------------------------------------ */

export function Legend({ items, className }: { items: { label: string; color: string; value?: ReactNode }[]; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted', className)}>
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[3px]" style={{ background: it.color }} />
          <span>{it.label}</span>
          {it.value != null && <b className="font-semibold text-fg">{it.value}</b>}
        </li>
      ))}
    </ul>
  )
}

interface TipProps {
  active?: boolean
  label?: unknown
  payload?: { name?: string; value?: number; color?: string; dataKey?: string; payload?: Record<string, unknown> }[]
  format: ValueFormat
  labelFormat?: (l: unknown) => string
}

function ChartTooltip({ active, label, payload, format, labelFormat }: TipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-36 rounded-box border border-line bg-surface px-3 py-2 text-xs shadow-lg">
      {label != null && <p className="mb-1.5 font-semibold text-fg">{labelFormat ? labelFormat(label) : String(label)}</p>}
      <ul className="space-y-1">
        {payload.map((p) => (
          <li key={p.dataKey ?? p.name} className="flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ background: p.color }} />
            <span className="flex-1 text-muted">{p.name}</span>
            <b className="font-semibold tabular-nums text-fg">{typeof p.value === 'number' ? format(p.value) : String(p.value)}</b>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface CartesianProps<T> {
  data: T[]
  /** Category / time key on the x axis. */
  x: keyof T & string
  series: Series[]
  height?: number
  valueFormat?: ValueFormat
  xFormat?: (v: unknown) => string
  /** Legend shows automatically for 2+ series. */
  legend?: boolean
  className?: string
}

function useSeriesColors(series: Series[]) {
  const c = useChartColors()
  // One series = the system's brand colour; several = distinct palette slots (fixed order).
  return { c, colorOf: (i: number) => series[i].color ?? (series.length === 1 ? c.primary : c.series[i % 8]) }
}

function axisProps(c: ChartColors) {
  return {
    tick: { fill: c.axis, fontSize: 11 },
    tickLine: false,
    axisLine: false,
  }
}

export function AreaChart<T extends Record<string, unknown>>({ data, x, series, height = 260, valueFormat = defaultFormat, xFormat, legend, stacked, className }: CartesianProps<T> & { stacked?: boolean }) {
  const { c, colorOf } = useSeriesColors(series)
  const showLegend = legend ?? series.length > 1
  return (
    <div className={className}>
      {showLegend && <Legend className="mb-3" items={series.map((s, i) => ({ label: s.label, color: colorOf(i) }))} />}
      <ResponsiveContainer width="100%" height={height}>
        <RAreaChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.key} id={`kiln-area-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colorOf(i)} stopOpacity={0.28} />
                <stop offset="100%" stopColor={colorOf(i)} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={x as string} {...axisProps(c)} tickFormatter={xFormat} minTickGap={16} />
          <YAxis {...axisProps(c)} tickFormatter={valueFormat} width={48} />
          <Tooltip cursor={{ stroke: c.axis, strokeDasharray: '3 3' }} content={<ChartTooltip format={valueFormat} labelFormat={xFormat} />} />
          {series.map((s, i) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stackId={stacked ? 'a' : undefined}
              stroke={colorOf(i)}
              strokeWidth={2}
              fill={`url(#kiln-area-${s.key})`}
              activeDot={{ r: 4, strokeWidth: 2, stroke: c.surface }}
            />
          ))}
        </RAreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function LineChart<T extends Record<string, unknown>>({ data, x, series, height = 260, valueFormat = defaultFormat, xFormat, legend, className }: CartesianProps<T>) {
  const { c, colorOf } = useSeriesColors(series)
  const showLegend = legend ?? series.length > 1
  return (
    <div className={className}>
      {showLegend && <Legend className="mb-3" items={series.map((s, i) => ({ label: s.label, color: colorOf(i) }))} />}
      <ResponsiveContainer width="100%" height={height}>
        <RLineChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={x as string} {...axisProps(c)} tickFormatter={xFormat} minTickGap={16} />
          <YAxis {...axisProps(c)} tickFormatter={valueFormat} width={48} />
          <Tooltip cursor={{ stroke: c.axis, strokeDasharray: '3 3' }} content={<ChartTooltip format={valueFormat} labelFormat={xFormat} />} />
          {series.map((s, i) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={colorOf(i)} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: c.surface }} />
          ))}
        </RLineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function BarChart<T extends Record<string, unknown>>({
  data,
  x,
  series,
  height = 260,
  valueFormat = defaultFormat,
  xFormat,
  legend,
  stacked,
  horizontal,
  className,
}: CartesianProps<T> & { stacked?: boolean; horizontal?: boolean }) {
  const { c, colorOf } = useSeriesColors(series)
  const showLegend = legend ?? series.length > 1
  const last = series.length - 1
  return (
    <div className={className}>
      {showLegend && <Legend className="mb-3" items={series.map((s, i) => ({ label: s.label, color: colorOf(i) }))} />}
      <ResponsiveContainer width="100%" height={height}>
        <RBarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 6, right: 8, left: 0, bottom: 0 }} barGap={2} barCategoryGap="24%">
          <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={!!horizontal} horizontal={!horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" {...axisProps(c)} tickFormatter={valueFormat} />
              <YAxis type="category" dataKey={x as string} {...axisProps(c)} tickFormatter={xFormat} width={110} />
            </>
          ) : (
            <>
              <XAxis dataKey={x as string} {...axisProps(c)} tickFormatter={xFormat} minTickGap={8} />
              <YAxis {...axisProps(c)} tickFormatter={valueFormat} width={48} />
            </>
          )}
          <Tooltip cursor={{ fill: c.grid, opacity: 0.4 }} content={<ChartTooltip format={valueFormat} labelFormat={xFormat} />} />
          {series.map((s, i) => {
            const rounded = !stacked || i === last
            const radius: [number, number, number, number] = rounded ? (horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]) : [0, 0, 0, 0]
            return (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                stackId={stacked ? 'a' : undefined}
                fill={colorOf(i)}
                radius={radius}
                maxBarSize={40}
                stroke={stacked ? c.surface : undefined}
                strokeWidth={stacked ? 1 : 0}
              />
            )
          })}
        </RBarChart>
      </ResponsiveContainer>
    </div>
  )
}

export interface DonutDatum {
  label: string
  value: number
  color?: string
}

export function DonutChart({
  data,
  height = 220,
  valueFormat = (n: number) => fmt.number(n),
  centerLabel = 'Total',
  showLegend = true,
  className,
}: {
  data: DonutDatum[]
  height?: number
  valueFormat?: ValueFormat
  centerLabel?: string
  showLegend?: boolean
  className?: string
}) {
  const c = useChartColors()
  const total = data.reduce((s, d) => s + d.value, 0)
  const colored = data.map((d, i) => ({ ...d, color: d.color ?? c.series[i % 8] }))
  return (
    <div className={cn('flex flex-col items-center gap-4 sm:flex-row', className)}>
      <div className="relative shrink-0" style={{ width: height, height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={colored} dataKey="value" nameKey="label" innerRadius="64%" outerRadius="100%" paddingAngle={data.length > 1 ? 1.5 : 0} stroke={c.surface} strokeWidth={2} isAnimationActive={false}>
              {colored.map((d) => (
                <Cell key={d.label} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip format={valueFormat} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-display text-xl font-semibold tabular-nums text-fg">{valueFormat(total)}</p>
            <p className="text-[11px] uppercase tracking-wider text-muted">{centerLabel}</p>
          </div>
        </div>
      </div>
      {showLegend && (
        <ul className="w-full min-w-0 flex-1 space-y-2 text-sm">
          {colored.map((d) => (
            <li key={d.label} className="flex items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: d.color }} />
              <span className="min-w-0 flex-1 truncate text-muted">{d.label}</span>
              <b className="font-semibold tabular-nums text-fg">{valueFormat(d.value)}</b>
              <span className="w-10 text-right text-xs tabular-nums text-muted">{total ? Math.round((d.value / total) * 100) : 0}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Tiny trend line for stat cards and table cells. */
export function Sparkline({ values, color, height = 36, className }: { values: number[]; color?: string; height?: number; className?: string }) {
  const c = useChartColors()
  const data = useMemo(() => values.map((v, i) => ({ i, v })), [values])
  // SVG presentation attributes can't take var(); resolve `var(--x)` against the live theme.
  const [resolved, setResolved] = useState<string | undefined>(undefined)
  useEffect(() => {
    const m = color?.match(/^var\((--[\w-]+)\)$/)
    setResolved(m ? getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() || undefined : color)
  }, [color, c])
  const stroke = resolved ?? c.primary
  const id = useMemo(() => `spark-${Math.random().toString(36).slice(2, 8)}`, [])
  return (
    <div className={className} style={{ height }} aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <RAreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.25} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={stroke} strokeWidth={2} fill={`url(#${id})`} isAnimationActive={false} />
        </RAreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Ranked horizontal bars in plain HTML (top products, branches, reasons…). */
export function BarList({
  items,
  valueFormat = (n: number) => fmt.number(n),
  max,
  className,
}: {
  items: { label: ReactNode; value: number; href?: string }[]
  valueFormat?: ValueFormat
  max?: number
  className?: string
}) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className={cn('space-y-2', className)}>
      {items.map((it, i) => (
        <li key={i} className="relative flex items-center gap-3 text-sm">
          <div className="relative min-w-0 flex-1 overflow-hidden rounded-[calc(var(--kiln-radius-box)-2px)]">
            <div className="absolute inset-y-0 left-0 rounded-[inherit] bg-primary/12" style={{ width: `${(it.value / top) * 100}%` }} />
            <span className="relative block truncate px-2.5 py-1.5 text-fg">{it.label}</span>
          </div>
          <b className="w-16 shrink-0 text-right font-semibold tabular-nums text-fg">{valueFormat(it.value)}</b>
        </li>
      ))}
    </ul>
  )
}

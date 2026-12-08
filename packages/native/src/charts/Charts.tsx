import { useState, type ReactNode } from 'react'
import { Pressable, View, type LayoutChangeEvent } from 'react-native'
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg'
import { alpha, fmt } from '@thepoet21/core'
import { Text } from '../Text'
import { shadow, usePoet } from '../theme'

export interface Series {
  key: string
  label: string
  color?: string
}
type ValueFormat = (n: number) => string
const compact: ValueFormat = (n) => fmt.compact(n)

function useWidth(initial = 0) {
  const [w, setW] = useState(initial)
  return { width: w, onLayout: (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width)) }
}

/** Rounded "nice" ticks from 0 to just above max. */
function niceTicks(max: number, count = 4) {
  if (max <= 0) return [0, 1]
  const raw = max / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const top = Math.ceil(max / step) * step
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
}

export function Legend({ items }: { items: { label: string; color: string; value?: ReactNode }[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
      {items.map((it) => (
        <View key={it.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: it.color }} />
          <Text variant="caption" tone="muted">{it.label}</Text>
          {it.value != null && <Text variant="caption" weight="semibold">{it.value}</Text>}
        </View>
      ))}
    </View>
  )
}

interface CartesianProps<T> {
  data: T[]
  x: keyof T & string
  series: Series[]
  height?: number
  valueFormat?: ValueFormat
  xFormat?: (v: unknown) => string
  legend?: boolean
}

function useSeriesColors(series: Series[]) {
  const { tokens: t } = usePoet()
  return (i: number) => series[i].color ?? (series.length === 1 ? t.color.primary : t.viz.series[i % 8])
}

/** Tap a point/bar to see its values (the touch equivalent of a hover tooltip). */
function Tip({ x, width, title, rows }: { x: number; width: number; title: string; rows: { label: string; color: string; value: string }[] }) {
  const { tokens: t, isDark } = usePoet()
  const w = 160
  const left = Math.max(0, Math.min(x - w / 2, width - w))
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', top: 0, left, width: w, padding: 10, borderRadius: t.radius.box, backgroundColor: t.color.surface, borderWidth: 1, borderColor: t.color.line }, shadow(2, isDark)]}>
      <Text variant="caption" weight="semibold">{title}</Text>
      {rows.map((r) => (
        <View key={r.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: r.color }} />
          <Text variant="caption" tone="muted" style={{ flex: 1 }} numberOfLines={1}>{r.label}</Text>
          <Text variant="caption" weight="semibold" numeric>{r.value}</Text>
        </View>
      ))}
    </View>
  )
}

function Cartesian<T extends Record<string, unknown>>({ data, x, series, height = 220, valueFormat = compact, xFormat, legend, kind, stacked }: CartesianProps<T> & { kind: 'bar' | 'line' | 'area'; stacked?: boolean }) {
  const { tokens: t } = usePoet()
  const colorOf = useSeriesColors(series)
  const { width, onLayout } = useWidth()
  const [active, setActive] = useState<number | null>(null)
  const padL = 44
  const padB = 22
  const padT = 8
  const plotW = Math.max(0, width - padL - 6)
  const plotH = height - padB - padT
  const num = (r: T, k: string) => Number(r[k]) || 0
  const max = Math.max(1, ...data.map((r) => (stacked ? series.reduce((s, se) => s + num(r, se.key), 0) : Math.max(...series.map((se) => num(r, se.key))))))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1]
  const yOf = (v: number) => padT + plotH - (v / top) * plotH
  const n = Math.max(1, data.length)
  const band = plotW / n
  const xOf = (i: number) => padL + band * i + band / 2
  const labelEvery = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(plotW / 44))))
  const showLegend = legend ?? series.length > 1

  const pick = (px: number) => {
    const i = Math.floor((px - padL) / band)
    setActive(i >= 0 && i < n ? (i === active ? null : i) : null)
  }

  return (
    <View>
      {showLegend && <View style={{ marginBottom: 10 }}><Legend items={series.map((s, i) => ({ label: s.label, color: colorOf(i) }))} /></View>}
      <View onLayout={onLayout} style={{ height }}>
        {width > 0 && (
          <Pressable onPress={(e) => pick(e.nativeEvent.locationX)} accessibilityRole="image" accessibilityLabel={`${kind} chart: ${series.map((s) => s.label).join(', ')}`}>
            <Svg width={width} height={height}>
              <Defs>
                {series.map((s, i) => (
                  <LinearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={colorOf(i)} stopOpacity={0.28} />
                    <Stop offset="1" stopColor={colorOf(i)} stopOpacity={0.02} />
                  </LinearGradient>
                ))}
              </Defs>
              {ticks.map((v) => (
                <G key={v}>
                  <Line x1={padL} x2={width - 6} y1={yOf(v)} y2={yOf(v)} stroke={t.viz.grid} strokeDasharray="3 3" strokeWidth={1} />
                  <SvgText x={padL - 6} y={yOf(v) + 4} fontSize={10} fill={t.viz.axis} textAnchor="end">{valueFormat(v)}</SvgText>
                </G>
              ))}
              {data.map((r, i) =>
                i % labelEvery === 0 ? (
                  <SvgText key={i} x={xOf(i)} y={height - 6} fontSize={10} fill={t.viz.axis} textAnchor="middle">
                    {xFormat ? xFormat(r[x]) : String(r[x])}
                  </SvgText>
                ) : null,
              )}
              {active != null && kind !== 'bar' && <Line x1={xOf(active)} x2={xOf(active)} y1={padT} y2={padT + plotH} stroke={t.viz.axis} strokeDasharray="3 3" />}
              {kind === 'bar' &&
                data.map((r, i) => {
                  const groupW = Math.min(band * 0.72, stacked ? 36 : 22 * series.length + 2 * (series.length - 1))
                  const barW = stacked ? groupW : (groupW - 2 * (series.length - 1)) / series.length
                  let acc = 0
                  return series.map((s, si) => {
                    const v = num(r, s.key)
                    const y0 = stacked ? yOf(acc) : yOf(0)
                    const y1 = stacked ? yOf((acc += v)) : yOf(v)
                    const bx = xOf(i) - groupW / 2 + (stacked ? 0 : si * (barW + 2))
                    const h = Math.max(0, y0 - y1)
                    const rTop = !stacked || si === series.length - 1 ? Math.min(4, barW / 2, h) : 0
                    const d = `M${bx} ${y0}V${y1 + rTop}a${rTop} ${rTop} 0 0 1 ${rTop} ${-rTop}h${barW - 2 * rTop}a${rTop} ${rTop} 0 0 1 ${rTop} ${rTop}V${y0}z`
                    return <Path key={s.key} d={d} fill={colorOf(si)} opacity={active == null || active === i ? 1 : 0.45} stroke={stacked ? t.color.surface : undefined} strokeWidth={stacked ? 1 : 0} />
                  })
                })}
              {kind !== 'bar' &&
                series.map((s, si) => {
                  const pts = data.map((r, i) => [xOf(i), yOf(num(r, s.key))] as const)
                  if (!pts.length) return null
                  // Smooth curve (Catmull-Rom → Bézier)
                  let d = `M${pts[0][0]} ${pts[0][1]}`
                  for (let i = 0; i < pts.length - 1; i++) {
                    const p0 = pts[i - 1] ?? pts[i]
                    const p1 = pts[i]
                    const p2 = pts[i + 1]
                    const p3 = pts[i + 2] ?? p2
                    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
                    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
                    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`
                  }
                  return (
                    <G key={s.key}>
                      {kind === 'area' && <Path d={`${d} L${pts[pts.length - 1][0]} ${yOf(0)} L${pts[0][0]} ${yOf(0)} Z`} fill={`url(#g-${s.key})`} />}
                      <Path d={d} fill="none" stroke={colorOf(si)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                      {active != null && pts[active] && <Circle cx={pts[active][0]} cy={pts[active][1]} r={5} fill={colorOf(si)} stroke={t.color.surface} strokeWidth={2} />}
                    </G>
                  )
                })}
            </Svg>
          </Pressable>
        )}
        {active != null && data[active] && (
          <Tip
            x={xOf(active)}
            width={width}
            title={xFormat ? xFormat(data[active][x]) : String(data[active][x])}
            rows={series.map((s, i) => ({ label: s.label, color: colorOf(i), value: valueFormat(num(data[active], s.key)) }))}
          />
        )}
      </View>
    </View>
  )
}

export function BarChart<T extends Record<string, unknown>>(p: CartesianProps<T> & { stacked?: boolean }) {
  return <Cartesian {...p} kind="bar" />
}
export function LineChart<T extends Record<string, unknown>>(p: CartesianProps<T>) {
  return <Cartesian {...p} kind="line" />
}
export function AreaChart<T extends Record<string, unknown>>(p: CartesianProps<T> & { stacked?: boolean }) {
  return <Cartesian {...p} kind="area" stacked={false} />
}

export interface DonutDatum {
  label: string
  value: number
  color?: string
}

export function DonutChart({ data, size = 180, valueFormat = (n: number) => fmt.number(n), centerLabel = 'Total', showLegend = true }: { data: DonutDatum[]; size?: number; valueFormat?: ValueFormat; centerLabel?: string; showLegend?: boolean }) {
  const { tokens: t } = usePoet()
  const [active, setActive] = useState<number | null>(null)
  const total = data.reduce((s, d) => s + d.value, 0)
  const colored = data.map((d, i) => ({ ...d, color: d.color ?? t.viz.series[i % 8] }))
  const r = size / 2
  const inner = r * 0.64
  let angle = -Math.PI / 2
  const gap = data.length > 1 ? 0.02 : 0
  const arcs = colored.map((d) => {
    const sweep = total ? (d.value / total) * Math.PI * 2 : 0
    const a0 = angle + gap / 2
    const a1 = angle + sweep - gap / 2
    angle += sweep
    const large = a1 - a0 > Math.PI ? 1 : 0
    const p = (a: number, rad: number) => `${r + rad * Math.cos(a)} ${r + rad * Math.sin(a)}`
    const path = sweep <= 0 ? '' : `M${p(a0, r)} A${r} ${r} 0 ${large} 1 ${p(a1, r)} L${p(a1, inner)} A${inner} ${inner} 0 ${large} 0 ${p(a0, inner)} Z`
    return { ...d, path }
  })
  const focus = active != null ? colored[active] : null
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          {arcs.map((a, i) => (
            <Path key={a.label} d={a.path} fill={a.color} opacity={active == null || active === i ? 1 : 0.4} />
          ))}
        </Svg>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="heading" numeric>{valueFormat(focus ? focus.value : total)}</Text>
          <Text variant="overline" tone="muted">{focus ? focus.label : centerLabel}</Text>
        </View>
      </View>
      {showLegend && (
        <View style={{ flex: 1, minWidth: 160, gap: 8 }}>
          {colored.map((d, i) => (
            <Pressable key={d.label} onPress={() => setActive(active === i ? null : i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: d.color }} />
              <Text variant="caption" tone="muted" style={{ flex: 1 }} numberOfLines={1}>{d.label}</Text>
              <Text variant="caption" weight="semibold" numeric>{valueFormat(d.value)}</Text>
              <Text variant="caption" tone="muted" numeric style={{ width: 36, textAlign: 'right' }}>{total ? Math.round((d.value / total) * 100) : 0}%</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  )
}

export function Sparkline({ values, color, height = 36, width: fixed }: { values: number[]; color?: string; height?: number; width?: number }) {
  const { tokens: t } = usePoet()
  const { width: measured, onLayout } = useWidth(fixed ?? 0)
  const w = fixed ?? measured
  const stroke = color ?? t.color.primary
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => [values.length > 1 ? (i / (values.length - 1)) * w : 0, 2 + (height - 4) * (1 - (v - min) / span)] as const)
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')
  return (
    <View onLayout={fixed ? undefined : onLayout} style={{ height, width: fixed }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {w > 0 && values.length > 1 && (
        <Svg width={w} height={height}>
          <Defs>
            <LinearGradient id="spark" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={stroke} stopOpacity={0.25} />
              <Stop offset="1" stopColor={stroke} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d={`${d} L${w} ${height} L0 ${height} Z`} fill="url(#spark)" />
          <Path d={d} fill="none" stroke={stroke} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        </Svg>
      )}
    </View>
  )
}

/** Ranked horizontal bars (top customers, branches, reasons). */
export function BarList({ items, valueFormat = (n: number) => fmt.number(n), max }: { items: { label: string; value: number }[]; valueFormat?: ValueFormat; max?: number }) {
  const { tokens: t } = usePoet()
  const top = max ?? Math.max(1, ...items.map((i) => i.value))
  return (
    <View style={{ gap: 8 }}>
      {items.map((it) => (
        <View key={it.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, borderRadius: t.radius.box, overflow: 'hidden', justifyContent: 'center', minHeight: 34 }}>
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(it.value / top) * 100}%`, backgroundColor: alpha(t.color.primary, 0.12), borderRadius: t.radius.box }} />
            <Text numberOfLines={1} style={{ paddingHorizontal: 10 }}>{it.label}</Text>
          </View>
          <Text weight="semibold" numeric style={{ minWidth: 64, textAlign: 'right' }}>{valueFormat(it.value)}</Text>
        </View>
      ))}
    </View>
  )
}

export { Rect }

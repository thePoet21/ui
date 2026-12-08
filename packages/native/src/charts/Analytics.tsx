import { useState, type ReactNode } from 'react'
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native'
import { alpha, displayValue, type ExportColumn, type ExportOptions, type Tone } from '@thepoet21/core'
import { useToneColors } from '../Badge'
import { Icon, type IconLike } from '../Icon'
import { Tabs } from '../Navigation'
import { Text } from '../Text'
import { shadow, usePoet } from '../theme'
import { ExportMenu } from '../data/ExportMenu'
import { Sparkline } from './Charts'

const TONE: Record<string, Tone> = { brand: 'primary', green: 'success', amber: 'warning', blue: 'info', red: 'danger', slate: 'neutral', plain: 'primary' }
export type StatTone = 'brand' | 'green' | 'amber' | 'blue' | 'red' | 'slate' | 'plain'

export interface StatCardProps {
  label: string
  value: ReactNode
  sub?: ReactNode
  icon?: IconLike
  tone?: StatTone
  /** Change vs previous period as a fraction (0.12 = +12%). */
  delta?: number
  deltaLabel?: string
  goodWhen?: 'up' | 'down'
  trend?: number[]
  onPress?: () => void
}

/** KPI tile with tinted left accent, delta chip and sparkline — same as web. */
export function StatCard({ label, value, sub, icon, tone = 'brand', delta, deltaLabel = 'vs last period', goodWhen = 'up', trend, onPress }: StatCardProps) {
  const { tokens: t, isDark } = usePoet()
  const tc = useToneColors()(TONE[tone])
  const up = (delta ?? 0) >= 0
  const good = delta == null || delta === 0 ? null : up === (goodWhen === 'up')
  const deltaTone = useToneColors()(good === null ? 'neutral' : good ? 'success' : 'danger')
  const body = (
    <>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <Text variant="overline" tone="muted" style={{ flex: 1 }}>{label}</Text>
        {icon && (
          <View style={{ width: 30, height: 30, borderRadius: t.radius.box, backgroundColor: tc.soft, alignItems: 'center', justifyContent: 'center' }}>
            {typeof icon === 'string' ? <Icon name={icon} size={16} color={tc.ink} /> : icon}
          </View>
        )}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, marginTop: 4 }}>
        <View style={{ flex: 1 }}>
          {typeof value === 'string' || typeof value === 'number' ? <Text variant="title" numeric numberOfLines={1} adjustsFontSizeToFit>{value}</Text> : value}
          {delta != null && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 999, backgroundColor: deltaTone.soft }}>
                <Icon name={up ? 'trend-up' : 'trend-down'} size={12} color={deltaTone.ink} />
                <Text variant="caption" weight="semibold" style={{ color: deltaTone.ink }}>{`${up ? '+' : ''}${(delta * 100).toFixed(Math.abs(delta) < 0.1 ? 1 : 0)}%`}</Text>
              </View>
              <Text variant="caption" tone="muted">{deltaLabel}</Text>
            </View>
          )}
          {sub ? <Text variant="caption" tone="muted" style={{ marginTop: 3 }}>{sub}</Text> : null}
        </View>
        {trend && trend.length > 1 && <Sparkline values={trend} color={tc.fill} width={84} />}
      </View>
    </>
  )
  const style = [
    { backgroundColor: t.color.surface, borderRadius: t.radius.card, borderWidth: 1, borderColor: t.color.line, borderLeftWidth: 4, borderLeftColor: tone === 'plain' ? t.color.line : tc.fill, padding: 14, experimental_backgroundImage: `linear-gradient(135deg, ${alpha(tc.fill, isDark ? 0.14 : 0.08)}, transparent 70%)` },
    shadow(1, isDark),
  ]
  if (!onPress) return <View style={style}>{body}</View>
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [...style, pressed && { opacity: 0.85 }]}>
      {body}
    </Pressable>
  )
}

/** KPI grid: 1 column on small phones, 2 on phones, up to 4 on tablets. */
export function StatGrid({ children, columns }: { children: ReactNode; columns?: number }) {
  const { width } = useWindowDimensions()
  const cols = columns ?? (width >= 1000 ? 4 : width >= 680 ? 3 : width >= 360 ? 2 : 1)
  const items = Array.isArray(children) ? children : [children]
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 }}>
      {items.map((c, i) => (
        <View key={i} style={{ width: `${100 / cols}%`, padding: 6 }}>
          {c}
        </View>
      ))}
    </View>
  )
}

export interface ChartCardProps<T> {
  title: string
  description?: string
  ranges?: { value: string; label: string }[]
  range?: string
  onRangeChange?: (v: string) => void
  children: ReactNode
  /** Enables a Table view (accessibility) and Excel/PDF export of the same data. */
  data?: T[]
  columns?: ExportColumn<T>[]
  exportOptions?: ExportOptions
  action?: ReactNode
}

export function ChartCard<T>({ title, description, ranges, range, onRangeChange, children, data, columns, exportOptions, action }: ChartCardProps<T>) {
  const { tokens: t, isDark } = usePoet()
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const canTable = !!(data && columns)
  return (
    <View style={[{ backgroundColor: t.color.surface, borderRadius: t.radius.card, borderWidth: 1, borderColor: t.color.line, padding: 16, gap: 12 }, shadow(1, isDark)]}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Text variant="heading">{title}</Text>
          {description ? <Text variant="caption" tone="muted">{description}</Text> : null}
        </View>
        {canTable && exportOptions && <ExportMenu rows={data} columns={columns} options={exportOptions} size="sm" iconOnly />}
        {action}
      </View>
      {(ranges || canTable) && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {ranges && range && onRangeChange && <Tabs variant="segmented" value={range} onChange={onRangeChange} items={ranges} />}
          {canTable && <Tabs variant="segmented" value={view} onChange={setView} items={[{ value: 'chart', label: 'Chart' }, { value: 'table', label: 'Table' }]} />}
        </View>
      )}
      {view === 'chart' || !canTable ? (
        children
      ) : (
        <ScrollView horizontal>
          <View style={{ borderWidth: 1, borderColor: t.color.line, borderRadius: t.radius.box, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', backgroundColor: t.color.subtle }}>
              {columns!.map((c) => (
                <Text key={c.header} variant="overline" tone="muted" style={{ width: 120, padding: 10, textAlign: c.format && c.format !== 'text' && c.format !== 'date' ? 'right' : 'left' }}>{c.header}</Text>
              ))}
            </View>
            {data!.map((row, i) => (
              <View key={i} style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: t.color.line }}>
                {columns!.map((c) => (
                  <Text key={c.header} numeric style={{ width: 120, padding: 10, textAlign: c.format && c.format !== 'text' && c.format !== 'date' ? 'right' : 'left' }}>
                    {displayValue(c.value(row), c.format, exportOptions?.currency, exportOptions?.locale)}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  )
}

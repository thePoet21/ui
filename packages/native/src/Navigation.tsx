import type { ReactNode } from 'react'
import { Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native'
import { alpha } from '@thepoet21/core'
import { renderIcon, type IconLike } from './Icon'
import { Text } from './Text'
import { font, usePoet } from './theme'

export interface TabItem<T extends string = string> {
  value: T
  label: string
  count?: number
  icon?: IconLike
  disabled?: boolean
}

/** Tabs: underline (default), pills or segmented. Scrolls sideways when crowded. */
export function Tabs<T extends string>({ value, onChange, items, variant = 'underline', style }: { value: T; onChange: (v: T) => void; items: TabItem<T>[]; variant?: 'underline' | 'pills' | 'segmented'; style?: StyleProp<ViewStyle> }) {
  const { tokens: t } = usePoet()
  const c = t.color
  const seg = variant === 'segmented'
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[{ flexGrow: 0 }, style]}
      contentContainerStyle={[
        { flexDirection: 'row', gap: variant === 'underline' ? 4 : 6 },
        variant === 'underline' && { borderBottomWidth: 1, borderBottomColor: c.line, minWidth: '100%' },
        seg && { backgroundColor: c.subtle, padding: 4, borderRadius: t.radius.ctl },
      ]}
      accessibilityRole="tablist"
    >
      {items.map((it) => {
        const on = it.value === value
        const fg = on ? (variant === 'pills' ? c.primaryFg : variant === 'underline' ? c.primaryInk : c.fg) : c.muted
        return (
          <Pressable
            key={it.value}
            disabled={it.disabled}
            onPress={() => onChange(it.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on, disabled: it.disabled }}
            style={[
              { flexDirection: 'row', alignItems: 'center', gap: 6, opacity: it.disabled ? 0.4 : 1 },
              variant === 'underline' && { paddingHorizontal: 12, paddingVertical: 11, borderBottomWidth: 2, borderBottomColor: on ? c.primary : 'transparent', marginBottom: -1 },
              variant === 'pills' && { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: on ? c.primary : 'transparent' },
              seg && { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Math.max(0, t.radius.ctl - 3), backgroundColor: on ? c.surface : 'transparent' },
            ]}
          >
            {renderIcon(it.icon, fg, 16)}
            <Text style={[{ color: fg, fontSize: 14 }, font(t, 'semibold')]}>{it.label}</Text>
            {it.count != null && (
              <View style={{ paddingHorizontal: 6, paddingVertical: 1, borderRadius: 999, backgroundColor: on && variant === 'pills' ? 'rgba(255,255,255,0.25)' : on && variant === 'underline' ? alpha(c.primary, 0.12) : c.subtle }}>
                <Text variant="caption" weight="bold" style={{ color: fg, fontSize: 10.5 }}>{it.count}</Text>
              </View>
            )}
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

export function Steps({ steps, current }: { steps: { label: string; description?: string }[]; current: number }) {
  const { tokens: t } = usePoet()
  const c = t.color
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {steps.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo'
        return (
          <View key={i} style={{ flex: 1, gap: 6 }}>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: state === 'todo' ? c.line : c.primary }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: state === 'done' ? c.primary : state === 'current' ? alpha(c.primary, 0.15) : c.subtle, borderWidth: state === 'current' ? 1 : 0, borderColor: c.primary }}>
                <Text style={{ fontSize: 10, color: state === 'done' ? c.primaryFg : state === 'current' ? c.primaryInk : c.muted }} weight="bold">{i + 1}</Text>
              </View>
              <Text variant="caption" weight="semibold" numberOfLines={1} tone={state === 'todo' ? 'muted' : 'default'} style={{ flex: 1 }}>{s.label}</Text>
            </View>
          </View>
        )
      })}
    </View>
  )
}

export function Pagination({ page, pageCount, onChange, total, pageSize }: { page: number; pageCount: number; onChange: (p: number) => void; total?: number; pageSize?: number }) {
  const { tokens: t } = usePoet()
  const c = t.color
  const from = total && pageSize ? (page - 1) * pageSize + 1 : 0
  const to = total && pageSize ? Math.min(total, page * pageSize) : 0
  const btn = (disabled: boolean): ViewStyle => ({ width: 40, height: 40, borderRadius: t.radius.ctl, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1, backgroundColor: c.surface })
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <Text variant="caption" tone="muted">{total != null && pageSize ? (total ? `${from}–${to} of ${total.toLocaleString()}` : 'No results') : `Page ${page} of ${pageCount}`}</Text>
      {pageCount > 1 && (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Pressable style={btn(page <= 1)} disabled={page <= 1} onPress={() => onChange(page - 1)} accessibilityLabel="Previous page">
            {renderIcon('chevron-left', c.fg)}
          </Pressable>
          <Text variant="caption" weight="semibold" numeric>{page} / {pageCount}</Text>
          <Pressable style={btn(page >= pageCount)} disabled={page >= pageCount} onPress={() => onChange(page + 1)} accessibilityLabel="Next page">
            {renderIcon('chevron-right', c.fg)}
          </Pressable>
        </View>
      )}
    </View>
  )
}

/** Horizontal filter chips (status, department…). */
export function Chips<T extends string>({ value, onChange, options, multiple }: { value: T | T[] | null; onChange: (v: T | T[] | null) => void; options: { value: T; label: string; count?: number }[]; multiple?: boolean }) {
  const { tokens: t } = usePoet()
  const c = t.color
  const sel = Array.isArray(value) ? value : value ? [value] : []
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
      {options.map((o) => {
        const on = sel.includes(o.value)
        return (
          <Pressable
            key={o.value}
            onPress={() => (multiple ? onChange(on ? sel.filter((x) => x !== o.value) : [...sel, o.value]) : onChange(on ? null : o.value))}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={({ pressed }) => ({ flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: on ? c.primary : c.line, backgroundColor: on ? alpha(c.primary, 0.1) : pressed ? c.subtle : c.surface })}
          >
            <Text variant="caption" weight="semibold" style={{ color: on ? c.primaryInk : c.fg }}>{o.label}</Text>
            {o.count != null && <Text variant="caption" tone="muted">{o.count}</Text>}
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

export type { ReactNode }

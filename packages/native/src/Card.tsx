import type { ReactNode } from 'react'
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { alpha, type Tone } from '@thepoet21/core'
import { IconTile, useToneColors } from './Badge'
import { Icon, type IconLike } from './Icon'
import { Text } from './Text'
import { shadow, usePoet } from './theme'

export function Card({ children, style, onPress, padded = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; padded?: boolean }) {
  const { tokens: t, isDark } = usePoet()
  const base: ViewStyle = { backgroundColor: t.color.surface, borderRadius: t.radius.card, borderWidth: 1, borderColor: t.color.line, padding: padded ? 16 : 0, overflow: 'hidden' }
  if (!onPress) return <View style={[base, shadow(1, isDark), style]}>{children}</View>
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [base, shadow(1, isDark), pressed && { backgroundColor: t.color.subtle }, style]}>
      {children}
    </Pressable>
  )
}

export interface SectionProps {
  title?: ReactNode
  description?: ReactNode
  icon?: IconLike
  action?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  /** No body padding (lists, tables). */
  flush?: boolean
  style?: StyleProp<ViewStyle>
}

/** Card with a tinted title strip: the main grouping block on screens. */
export function Section({ title, description, icon, action, footer, children, flush, style }: SectionProps) {
  const { tokens: t, isDark } = usePoet()
  return (
    <View style={[{ backgroundColor: t.color.surface, borderRadius: t.radius.card, borderWidth: 1, borderColor: t.color.line, overflow: 'hidden' }, shadow(1, isDark), style]}>
      {(title || action) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: t.color.line, backgroundColor: alpha(t.color.subtle, 0.6) }}>
          {icon && <IconTile icon={icon} size={32} />}
          <View style={{ flex: 1, minWidth: 0 }}>
            {title ? typeof title === 'string' ? <Text variant="heading">{title}</Text> : title : null}
            {description ? <Text variant="caption" tone="muted">{description}</Text> : null}
          </View>
          {action}
        </View>
      )}
      <View style={!flush && { padding: 16 }}>{children}</View>
      {footer && <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: t.color.line, backgroundColor: alpha(t.color.subtle, 0.4) }}>{footer}</View>}
    </View>
  )
}

export function Divider({ label, style }: { label?: string; style?: StyleProp<ViewStyle> }) {
  const { tokens: t } = usePoet()
  if (!label) return <View style={[{ height: 1, backgroundColor: t.color.line }, style]} />
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>
      <View style={{ flex: 1, height: 1, backgroundColor: t.color.line }} />
      <Text variant="overline" tone="muted">{label}</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: t.color.line }} />
    </View>
  )
}

export interface DescriptionItem {
  label: ReactNode
  value: ReactNode
  full?: boolean
}

/** Label/value pairs for detail screens (two columns on wide screens). */
export function DescriptionList({ items, columns = 2 }: { items: DescriptionItem[]; columns?: 1 | 2 }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
      {items.map((it, i) => (
        <View key={i} style={{ width: it.full || columns === 1 ? '100%' : '50%', paddingRight: 12 }}>
          <Text variant="overline" tone="muted">{it.label}</Text>
          <View style={{ marginTop: 3 }}>{typeof it.value === 'string' || typeof it.value === 'number' ? <Text>{it.value}</Text> : (it.value ?? <Text tone="muted">—</Text>)}</View>
        </View>
      ))}
    </View>
  )
}

export interface TimelineItem {
  id?: string | number
  title: ReactNode
  description?: ReactNode
  time?: ReactNode
  icon?: IconLike
  tone?: Tone
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  const { tokens: t } = usePoet()
  const tone = useToneColors()
  return (
    <View>
      {items.map((it, i) => {
        const tc = tone(it.tone ?? 'primary')
        return (
          <View key={it.id ?? i} style={{ flexDirection: 'row', gap: 12, paddingBottom: i < items.length - 1 ? 16 : 0 }}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: tc.soft, alignItems: 'center', justifyContent: 'center' }}>
                {typeof it.icon === 'string' ? <Icon name={it.icon} size={15} color={tc.ink} /> : <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tc.ink }} />}
              </View>
              {i < items.length - 1 && <View style={{ flex: 1, width: 1, backgroundColor: t.color.line, marginTop: 4 }} />}
            </View>
            <View style={{ flex: 1, paddingTop: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <Text variant="label" style={{ flex: 1 }}>{it.title}</Text>
                {it.time ? <Text variant="caption" tone="muted">{it.time}</Text> : null}
              </View>
              {it.description ? <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>{it.description}</Text> : null}
            </View>
          </View>
        )
      })}
    </View>
  )
}

/** Tappable list row: icon tile, title, subtitle, trailing content and chevron. */
export function ListItem({ title, subtitle, icon, trailing, onPress, chevron = !!onPress, style }: { title: ReactNode; subtitle?: ReactNode; icon?: IconLike; trailing?: ReactNode; onPress?: () => void; chevron?: boolean; style?: StyleProp<ViewStyle> }) {
  const { tokens: t } = usePoet()
  const body = (
    <>
      {icon && <IconTile icon={icon} size={36} />}
      <View style={{ flex: 1, minWidth: 0 }}>
        {typeof title === 'string' ? <Text variant="label" numberOfLines={1}>{title}</Text> : title}
        {subtitle ? typeof subtitle === 'string' ? <Text variant="caption" tone="muted" numberOfLines={1}>{subtitle}</Text> : subtitle : null}
      </View>
      {trailing}
      {chevron && <Icon name="chevron-right" size={16} color={t.color.muted} />}
    </>
  )
  const base: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 56 }
  if (!onPress) return <View style={[base, style]}>{body}</View>
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [base, pressed && { backgroundColor: t.color.subtle }, style]}>
      {body}
    </Pressable>
  )
}

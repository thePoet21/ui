import { useEffect, useRef, type ReactNode } from 'react'
import { ActivityIndicator, Animated, Pressable, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native'
import { alpha, type Tone } from '@thepoet21/core'
import { IconTile, useToneColors } from './Badge'
import { Icon, type IconLike } from './Icon'
import { Text } from './Text'
import { usePoet } from './theme'

export function Spinner({ size = 'small', color }: { size?: 'small' | 'large'; color?: string }) {
  const { tokens: t } = usePoet()
  return <ActivityIndicator size={size} color={color ?? t.color.primary} />
}

export function Skeleton({ width = '100%', height = 14, radius, style }: { width?: DimensionValue; height?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const { tokens: t } = usePoet()
  const o = useRef(new Animated.Value(0.5)).current
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([Animated.timing(o, { toValue: 1, duration: 700, useNativeDriver: true }), Animated.timing(o, { toValue: 0.5, duration: 700, useNativeDriver: true })]))
    loop.start()
    return () => loop.stop()
  }, [o])
  return <Animated.View style={[{ width, height, borderRadius: radius ?? t.radius.box, backgroundColor: t.color.subtle, opacity: o }, style]} />
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <View style={{ gap: 8 }}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '60%' : '100%'} />
      ))}
    </View>
  )
}

const ALERT_ICON: Record<Tone, string> = { info: 'info', success: 'success', warning: 'warning', danger: 'error', neutral: 'info', primary: 'info' }

export function Alert({ tone = 'info', title, children, action, onDismiss, style }: { tone?: Tone; title?: ReactNode; children?: ReactNode; action?: ReactNode; onDismiss?: () => void; style?: StyleProp<ViewStyle> }) {
  const { tokens: t } = usePoet()
  const tc = useToneColors()(tone)
  return (
    <View accessibilityRole={tone === 'danger' ? 'alert' : undefined} style={[{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: t.radius.card, borderWidth: 1, borderColor: alpha(tc.fill, 0.3), backgroundColor: tc.soft }, style]}>
      <Icon name={ALERT_ICON[tone]} size={18} color={tc.ink} />
      <View style={{ flex: 1, gap: 2 }}>
        {title ? <Text variant="label" weight="semibold" style={{ color: tc.ink }}>{title}</Text> : null}
        {children ? typeof children === 'string' ? <Text variant="caption" style={{ color: tc.ink }}>{children}</Text> : children : null}
        {action ? <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>{action}</View> : null}
      </View>
      {onDismiss && (
        <Pressable onPress={onDismiss} accessibilityLabel="Dismiss" hitSlop={10}>
          <Icon name="close" size={16} color={tc.ink} />
        </Pressable>
      )}
    </View>
  )
}

export function EmptyState({ icon = 'inbox', title, description, action, compact }: { icon?: IconLike; title: ReactNode; description?: ReactNode; action?: ReactNode; compact?: boolean }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: compact ? 24 : 44, paddingHorizontal: 20 }}>
      <IconTile icon={icon} size={48} />
      <Text variant="heading" align="center" style={{ marginTop: 12 }}>{title}</Text>
      {description ? <Text variant="caption" tone="muted" align="center" style={{ marginTop: 4, maxWidth: 300 }}>{description}</Text> : null}
      {action ? <View style={{ marginTop: 16, flexDirection: 'row', gap: 8 }}>{action}</View> : null}
    </View>
  )
}

export interface ProgressProps {
  value: number
  max?: number
  tone?: Tone
  thresholds?: { good: number; warn: number }
  label?: ReactNode
  showValue?: boolean
  size?: 'sm' | 'md'
  /** Name for screen readers when `label` is missing or is not plain text. */
  accessibilityLabel?: string
}

export function Progress({ value, max = 100, tone = 'primary', thresholds, label, showValue, size = 'md', accessibilityLabel }: ProgressProps) {
  const { tokens: t } = usePoet()
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const tn: Tone = thresholds ? (pct >= thresholds.good ? 'success' : pct >= thresholds.warn ? 'warning' : 'danger') : tone
  const tc = useToneColors()(tn)
  const w = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(w, { toValue: pct, duration: 500, useNativeDriver: false }).start()
  }, [pct, w])
  return (
    <View accessible accessibilityLabel={accessibilityLabel ?? (typeof label === 'string' ? label : 'Progress')} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}>
      {(label || showValue) && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text variant="caption" weight="medium">{label}</Text>
          {showValue && <Text variant="caption" tone="muted" numeric>{Math.round(pct)}%</Text>}
        </View>
      )}
      <View style={{ height: size === 'sm' ? 6 : 10, borderRadius: 999, backgroundColor: t.color.subtle, overflow: 'hidden' }}>
        <Animated.View style={{ height: '100%', borderRadius: 999, backgroundColor: tc.fill, width: w.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }} />
      </View>
    </View>
  )
}

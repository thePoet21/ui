import type { ReactNode } from 'react'
import { Image, View, type StyleProp, type ViewStyle } from 'react-native'
import { alpha, fmt, statusMeta, type Tone } from '@thepoet21/core'
import { Icon, renderIcon, type IconLike } from './Icon'
import { Text } from './Text'
import { font, usePoet } from './theme'

export { registerStatuses, statusMeta, type StatusDef, type Tone } from '@thepoet21/core'

export function useToneColors() {
  const { tokens: t } = usePoet()
  const c = t.color
  return (tone: Tone) =>
    ({
      neutral: { fill: c.muted, ink: c.muted, soft: c.subtle },
      primary: { fill: c.primary, ink: c.primaryInk, soft: alpha(c.primary, 0.12) },
      success: { fill: c.success, ink: c.successInk, soft: alpha(c.success, 0.14) },
      warning: { fill: c.warning, ink: c.warningInk, soft: alpha(c.warning, 0.16) },
      danger: { fill: c.danger, ink: c.dangerInk, soft: alpha(c.danger, 0.12) },
      info: { fill: c.info, ink: c.infoInk, soft: alpha(c.info, 0.12) },
    })[tone]
}

export interface BadgeProps {
  children: ReactNode
  tone?: Tone
  variant?: 'soft' | 'solid' | 'outline'
  icon?: IconLike
  dot?: boolean
  size?: 'sm' | 'md'
  style?: StyleProp<ViewStyle>
}

export function Badge({ children, tone = 'neutral', variant = 'soft', icon, dot, size = 'sm', style }: BadgeProps) {
  const { tokens: t } = usePoet()
  const tc = useToneColors()(tone)
  const fg = variant === 'solid' ? '#ffffff' : variant === 'outline' ? t.color.fg : tc.ink
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          alignSelf: 'flex-start',
          borderRadius: 999,
          paddingHorizontal: size === 'sm' ? 8 : 10,
          paddingVertical: size === 'sm' ? 2 : 4,
          backgroundColor: variant === 'solid' ? tc.fill : variant === 'outline' ? 'transparent' : tc.soft,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: t.color.line,
        },
        style,
      ]}
    >
      {dot && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: fg }} />}
      {renderIcon(icon, fg, size === 'sm' ? 12 : 14)}
      <Text style={[{ color: fg, fontSize: size === 'sm' ? 11.5 : 12.5, lineHeight: 16 }, font(t, 'semibold')]} numberOfLines={1}>
        {children}
      </Text>
    </View>
  )
}

/** Status pill from the shared registry: icon + label, never colour alone. */
export function StatusBadge({ status, label, size, style }: { status: string; label?: string; size?: 'sm' | 'md'; style?: StyleProp<ViewStyle> }) {
  const m = statusMeta(status)
  return (
    <Badge tone={m.tone} icon={m.icon} size={size} style={style}>
      {label ?? m.label}
    </Badge>
  )
}

const AV = { xs: 24, sm: 32, md: 40, lg: 48, xl: 64 }

export function Avatar({ name, src, size = 'md', status, style }: { name: string; src?: string; size?: keyof typeof AV; status?: 'online' | 'away' | 'offline'; style?: StyleProp<ViewStyle> }) {
  const { tokens: t } = usePoet()
  const tone = useToneColors()
  const tints: Tone[] = ['primary', 'success', 'info', 'warning', 'danger']
  const tc = tone(tints[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % tints.length])
  const d = AV[size]
  return (
    <View style={[{ width: d, height: d }, style]}>
      {src ? (
        <Image source={{ uri: src }} style={{ width: d, height: d, borderRadius: d / 2 }} accessibilityLabel={name} />
      ) : (
        <View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: tc.soft, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel={name}>
          <Text style={[{ color: tc.ink, fontSize: d * 0.38, lineHeight: d * 0.5 }, font(t, 'semibold')]}>{fmt.initials(name)}</Text>
        </View>
      )}
      {status && (
        <View
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: d * 0.28,
            height: d * 0.28,
            borderRadius: d,
            borderWidth: 2,
            borderColor: t.color.surface,
            backgroundColor: status === 'online' ? t.color.success : status === 'away' ? t.color.warning : t.color.muted,
          }}
        />
      )}
    </View>
  )
}

export function AvatarGroup({ names, max = 4, size = 'sm' }: { names: string[]; max?: number; size?: keyof typeof AV }) {
  const { tokens: t } = usePoet()
  const shown = names.slice(0, max)
  const rest = names.length - shown.length
  const d = AV[size]
  return (
    <View style={{ flexDirection: 'row' }}>
      {shown.map((n, i) => (
        <View key={n} style={{ marginLeft: i ? -d * 0.25 : 0, borderRadius: d, borderWidth: 2, borderColor: t.color.surface }}>
          <Avatar name={n} size={size} />
        </View>
      ))}
      {rest > 0 && (
        <View style={{ marginLeft: -d * 0.25, width: d + 4, height: d + 4, borderRadius: d, borderWidth: 2, borderColor: t.color.surface, backgroundColor: t.color.subtle, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="caption" weight="semibold" tone="muted">
            +{rest}
          </Text>
        </View>
      )}
    </View>
  )
}

/** Small round icon tile used in headers, list rows and stat cards. */
export function IconTile({ icon, tone = 'primary', size = 36 }: { icon: IconLike; tone?: Tone; size?: number }) {
  const { tokens: t } = usePoet()
  const tc = useToneColors()(tone)
  return (
    <View style={{ width: size, height: size, borderRadius: Math.min(t.radius.box, size / 2), backgroundColor: tc.soft, alignItems: 'center', justifyContent: 'center' }}>
      {typeof icon === 'string' ? <Icon name={icon} color={tc.ink} size={size * 0.5} /> : renderIcon(icon, tc.ink, size * 0.5)}
    </View>
  )
}

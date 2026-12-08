import { createContext, useContext, type ReactNode } from 'react'
import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { alpha } from '@thepoet21/core'
import { IconColorContext, renderIcon, type IconLike } from './Icon'
import { Text } from './Text'
import { controlHeight, font, shadow, usePoet } from './theme'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'soft' | 'danger' | 'success' | 'link'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

/** True inside a PageHeader banner: buttons switch to their on-brand look. */
export const OnBrandContext = createContext(false)

export interface ButtonProps {
  children?: ReactNode
  onPress?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: IconLike
  iconRight?: IconLike
  loading?: boolean
  disabled?: boolean
  block?: boolean
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
}

export function Button({ children, onPress, variant = 'primary', size = 'md', icon, iconRight, loading, disabled, block, style, accessibilityLabel }: ButtonProps) {
  const { tokens: t, isDark } = usePoet()
  const onBrand = useContext(OnBrandContext)
  const c = t.color
  const h = { xs: 30, sm: 36, md: controlHeight(t), lg: 54 }[size]
  const px = { xs: 10, sm: 12, md: 16, lg: 22 }[size]
  const fs = { xs: 12, sm: 13, md: 15, lg: 16 }[size]
  const is = { xs: 14, sm: 16, md: 18, lg: 20 }[size]

  const look: Record<ButtonVariant, { bg: string; fg: string; border?: string; pressed: string }> = onBrand
    ? {
        primary: { bg: '#ffffff', fg: c.primaryStrong, pressed: 'rgba(255,255,255,0.85)' },
        secondary: { bg: c.secondary, fg: c.secondaryFg, pressed: c.secondary },
        outline: { bg: 'rgba(255,255,255,0.12)', fg: '#ffffff', border: 'rgba(255,255,255,0.35)', pressed: 'rgba(255,255,255,0.22)' },
        ghost: { bg: 'transparent', fg: '#ffffff', pressed: 'rgba(255,255,255,0.15)' },
        soft: { bg: 'rgba(255,255,255,0.15)', fg: '#ffffff', pressed: 'rgba(255,255,255,0.25)' },
        danger: { bg: 'rgba(255,255,255,0.12)', fg: '#ffffff', border: 'rgba(255,255,255,0.3)', pressed: c.danger },
        success: { bg: c.success, fg: '#ffffff', pressed: c.success },
        link: { bg: 'transparent', fg: '#ffffff', pressed: 'transparent' },
      }
    : {
        primary: { bg: c.primary, fg: c.primaryFg, pressed: c.primaryStrong },
        secondary: { bg: c.secondary, fg: c.secondaryFg, pressed: c.secondary },
        outline: { bg: c.surface, fg: c.fg, border: c.line, pressed: c.subtle },
        ghost: { bg: 'transparent', fg: c.fg, pressed: c.subtle },
        soft: { bg: alpha(c.primary, 0.12), fg: c.primaryInk, pressed: alpha(c.primary, 0.2) },
        danger: { bg: c.danger, fg: '#ffffff', pressed: '#b91c1c' },
        success: { bg: c.success, fg: '#ffffff', pressed: '#15803d' },
        link: { bg: 'transparent', fg: c.primaryInk, pressed: 'transparent' },
      }
  const v = look[variant]
  const off = disabled || loading

  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={({ pressed }) => [
        {
          height: variant === 'link' ? undefined : h,
          paddingHorizontal: variant === 'link' ? 0 : px,
          borderRadius: t.radius.ctl,
          backgroundColor: pressed ? v.pressed : v.bg,
          borderWidth: v.border ? 1 : 0,
          borderColor: v.border,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: off ? 0.5 : 1,
          alignSelf: block ? 'stretch' : 'flex-start',
          transform: [{ scale: pressed && variant !== 'link' ? 0.98 : 1 }],
        },
        (variant === 'primary' || variant === 'danger' || variant === 'success') && !onBrand && shadow(1, isDark),
        style,
      ]}
    >
      <IconColorContext.Provider value={v.fg}>
        {loading ? <ActivityIndicator size="small" color={v.fg} /> : renderIcon(icon, v.fg, is)}
        {children != null && (
          <Text style={[{ color: v.fg, fontSize: fs, lineHeight: fs + 4 }, font(t, 'semibold'), variant === 'link' && { textDecorationLine: 'underline' }]} numberOfLines={1}>
            {children}
          </Text>
        )}
        {renderIcon(iconRight, v.fg, is)}
      </IconColorContext.Provider>
    </Pressable>
  )
}

export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'icon' | 'iconRight' | 'block'> {
  icon: IconLike
  /** Accessible name. */
  label: string
}

export function IconButton({ icon, label, size = 'md', variant = 'ghost', style, ...rest }: IconButtonProps) {
  const { tokens: t } = usePoet()
  const d = { xs: 30, sm: 36, md: controlHeight(t), lg: 54 }[size]
  return <Button icon={icon} size={size} variant={variant} accessibilityLabel={label} style={[{ width: d, paddingHorizontal: 0 }, style]} {...rest} />
}

/** Lays buttons out in a row (wraps on narrow screens). */
export function ButtonRow({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }, style]}>{children}</View>
}

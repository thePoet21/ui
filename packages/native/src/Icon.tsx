import { createContext, isValidElement, useContext, useSyncExternalStore, type ReactElement, type ReactNode } from 'react'
import type { ColorValue, StyleProp, ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { getGlyph, hasIcon, iconStore, type IconName } from '@thepoet21/core'
import { usePoet } from './theme'

export { registerIcons, hasIcon, listIcons, type IconName, type CustomGlyph } from '@thepoet21/core'

/** Colour that icons inherit when no `color` is passed (RN has no CSS currentColor). */
export const IconColorContext = createContext<string | null>(null)

export interface IconProps {
  name: IconName
  size?: number
  color?: string
  /** Override the theme's outline weight for this icon. */
  strokeWidth?: number
  style?: StyleProp<ViewStyle>
  /** Accessible label; decorative when omitted. */
  title?: string
}

const warned = new Set<string>()

/** Poet icon on native: same glyphs, styles and registry as web. */
export function Icon({ name, size = 20, color, strokeWidth, style, title }: IconProps) {
  useSyncExternalStore(iconStore.subscribe, iconStore.getVersion, iconStore.getVersion)
  const { tokens } = usePoet()
  const inherited = useContext(IconColorContext)
  const g = getGlyph(name)
  if (!g) {
    if (!warned.has(name)) {
      warned.add(name)
      console.warn(`[poet] Unknown icon "${name}". Register it with registerIcons().`)
    }
    return null
  }
  const c = color ?? inherited ?? tokens.color.fg
  const ic = tokens.icons
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={style} {...(title ? { accessible: true, accessibilityLabel: title, role: 'img' as const } : {})}>
      {g.accent && ic.style === 'duotone' && <Path d={g.accent} fill={ic.accent === 'currentColor' ? c : ic.accent} opacity={ic.accentOpacity} />}
      {g.d ? <Path d={g.d} fill="none" stroke={c} strokeWidth={strokeWidth ?? ic.stroke} strokeLinecap="round" strokeLinejoin="round" /> : null}
      {g.solid && <Path d={g.solid} fill={c} />}
    </Svg>
  )
}

/** An icon given by name (string) or as a ready element. */
export type IconLike = IconName | ReactElement | null | undefined

export function renderIcon(icon: IconLike, color?: string, size = 18): ReactNode {
  if (!icon) return null
  if (typeof icon === 'string') return hasIcon(icon) ? <Icon name={icon} color={color} size={size} /> : null
  if (isValidElement(icon)) return icon
  return null
}

/** Tab-bar icon factory for React Navigation / expo-router: `tabBarIcon: tabIcon('invoice')`. */
export const tabIcon =
  (name: IconName) =>
  ({ color, size }: { color: ColorValue; size: number; focused?: boolean }) => <Icon name={name} color={typeof color === 'string' ? color : undefined} size={size} />

import type { ReactElement, ReactNode } from 'react'
import { Pressable, RefreshControl, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { alpha, statusMeta, type KilnTokens } from '@kiln/core'
import { OnBrandContext } from '../Button'
import { Icon, IconColorContext, renderIcon, type IconLike } from '../Icon'
import { Text } from '../Text'
import { font, useKiln } from '../theme'

export interface ScreenProps {
  children: ReactNode
  /** Scroll the content (default true). */
  scroll?: boolean
  /** Horizontal + vertical padding (default true). */
  padded?: boolean
  /** Pull-to-refresh. */
  refreshing?: boolean
  onRefresh?: () => void
  /** Add top safe-area padding (when there is no navigation header). */
  safeTop?: boolean
  /** Content pinned under the scroll area (e.g. a sticky action bar). */
  footer?: ReactNode
  contentStyle?: StyleProp<ViewStyle>
}

/** A screen: canvas background, safe areas, scroll + pull-to-refresh, consistent spacing. */
export function Screen({ children, scroll = true, padded = true, refreshing, onRefresh, safeTop, footer, contentStyle }: ScreenProps) {
  const { tokens: t } = useKiln()
  const insets = useSafeAreaInsets()
  const pad: ViewStyle = { padding: padded ? 16 : 0, paddingTop: (padded ? 16 : 0) + (safeTop ? insets.top : 0), gap: 16, paddingBottom: (padded ? 24 : 0) + (footer ? 0 : insets.bottom) }
  return (
    <View style={{ flex: 1, backgroundColor: t.color.canvas }}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[pad, { maxWidth: 1100, width: '100%', alignSelf: 'center' }, contentStyle]}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={t.color.primary} colors={[t.color.primary]} /> : undefined}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, pad, contentStyle]}>{children}</View>
      )}
      {footer && <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: insets.bottom + 12, borderTopWidth: 1, borderTopColor: t.color.line, backgroundColor: t.color.surface }}>{footer}</View>}
    </View>
  )
}

export interface PageHeaderProps {
  title: string
  subtitle?: string
  icon?: IconLike
  status?: string
  /** Buttons on the banner switch to their on-brand look automatically. */
  actions?: ReactNode
  variant?: 'banner' | 'plain'
  style?: StyleProp<ViewStyle>
}

/** The gradient page banner from the web kit, drawn with SVG so it works everywhere. */
export function PageHeader({ title, subtitle, icon, status, actions, variant = 'banner', style }: PageHeaderProps) {
  const { tokens: t } = useKiln()
  const banner = variant === 'banner'
  const meta = status ? statusMeta(status) : null
  const fg = banner ? '#ffffff' : t.color.fg
  return (
    <View style={[{ borderRadius: banner ? t.radius.card : 0, overflow: 'hidden', padding: banner ? 18 : 0 }, style]}>
      {banner && (
        <Svg style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="kilnHeader" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={t.color.headerFrom} />
              <Stop offset="1" stopColor={t.color.headerTo} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#kilnHeader)" />
          <Circle cx="92%" cy="-10%" r="90" fill="none" stroke="#ffffff" strokeOpacity={0.1} strokeWidth={2} />
          <Circle cx="92%" cy="-10%" r="52" fill="#ffffff" fillOpacity={0.06} />
        </Svg>
      )}
      <IconColorContext.Provider value={fg}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          {icon && (
            <View style={{ width: 44, height: 44, borderRadius: t.radius.box, alignItems: 'center', justifyContent: 'center', backgroundColor: banner ? 'rgba(255,255,255,0.18)' : alpha(t.color.primary, 0.12) }}>
              {renderIcon(icon, banner ? '#ffffff' : t.color.primaryInk, 22)}
            </View>
          )}
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <Text variant="title" style={{ color: fg }}>{title}</Text>
              {meta && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: banner ? 'rgba(255,255,255,0.2)' : t.color.subtle }}>
                  <Icon name={meta.icon} size={12} color={fg} />
                  <Text style={[{ color: fg, fontSize: 11.5 }, font(t, 'semibold')]}>{meta.label}</Text>
                </View>
              )}
            </View>
            {subtitle ? <Text variant="caption" style={{ color: banner ? 'rgba(255,255,255,0.82)' : t.color.muted, marginTop: 3 }}>{subtitle}</Text> : null}
          </View>
        </View>
      </IconColorContext.Provider>
      {actions && (
        <OnBrandContext.Provider value={banner}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>{actions}</View>
        </OnBrandContext.Provider>
      )}
    </View>
  )
}

/** Simple top bar for screens without a navigation header (or custom stacks). */
export function AppBar({ title, subtitle, onBack, actions, safeTop = true }: { title: string; subtitle?: string; onBack?: () => void; actions?: ReactNode; safeTop?: boolean }) {
  const { tokens: t } = useKiln()
  const insets = useSafeAreaInsets()
  return (
    <View style={{ paddingTop: safeTop ? insets.top : 0, backgroundColor: t.color.surface, borderBottomWidth: 1, borderBottomColor: t.color.line }}>
      <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8 }}>
        {onBack && (
          <Pressable onPress={onBack} accessibilityLabel="Back" hitSlop={8} style={{ padding: 8 }}>
            <Icon name="arrow-left" size={22} />
          </Pressable>
        )}
        <View style={{ flex: 1, paddingLeft: onBack ? 0 : 8 }}>
          <Text variant="heading" numberOfLines={1}>{title}</Text>
          {subtitle ? <Text variant="caption" tone="muted" numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }}>{actions}</View>
      </View>
    </View>
  )
}

/* ------------------------------------------------------------------ */
/* Navigation: the same NavGroup config the web sidebar uses.          */

export interface NavItem {
  label: string
  href: string
  icon?: string
  badge?: number | string
  exact?: boolean
  children?: NavItem[]
  hidden?: boolean
}
export interface NavGroup {
  title?: string
  items: NavItem[]
}

/** Grouped navigation list (drawer content or a "More" tab), driven by the web nav config. */
export function NavList({ nav, activeHref, onNavigate, header }: { nav: NavGroup[]; activeHref?: string; onNavigate: (href: string) => void; header?: ReactElement }) {
  const { tokens: t } = useKiln()
  const s = t.color.sidebar
  return (
    <View style={{ gap: 18, backgroundColor: s.bg, paddingVertical: 12 }}>
      {header}
      {nav.map((g, gi) => (
        <View key={g.title ?? gi} style={{ gap: 2, paddingHorizontal: 10 }}>
          {g.title ? <Text style={[{ color: s.section, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', paddingHorizontal: 12, marginBottom: 4 }, font(t, 'bold')]}>{g.title}</Text> : null}
          {g.items
            .filter((i) => !i.hidden)
            .flatMap((i) => [i, ...(i.children?.filter((c) => !c.hidden) ?? [])])
            .map((it) => {
              const on = activeHref === it.href
              const fg = on ? s.activeFg : s.fg
              return (
                <Pressable key={it.href + it.label} onPress={() => onNavigate(it.href)} accessibilityRole="link" accessibilityState={{ selected: on }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingHorizontal: 12, borderRadius: t.radius.ctl, backgroundColor: on ? s.activeBg : pressed ? s.hover : 'transparent' })}>
                  {it.icon ? <Icon name={it.icon} size={20} color={fg} /> : null}
                  <Text style={[{ color: fg, flex: 1, fontSize: 15 }, font(t, on ? 'semibold' : 'medium')]}>{it.label}</Text>
                  {it.badge != null && it.badge !== 0 && (
                    <View style={{ minWidth: 20, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999, backgroundColor: on ? alpha('#000000', 0.15) : t.color.danger }}>
                      <Text style={[{ color: '#fff', fontSize: 11, textAlign: 'center' }, font(t, 'bold')]}>{it.badge}</Text>
                    </View>
                  )}
                </Pressable>
              )
            })}
        </View>
      ))}
    </View>
  )
}

/** React Navigation / expo-router theme from Kiln tokens: `<ThemeProvider value={navigationTheme(tokens)}>`. */
export function navigationTheme(t: KilnTokens) {
  const f = (weight: '400' | '500' | '600' | '700', fam?: string) => ({ fontFamily: fam ?? 'System', fontWeight: weight })
  return {
    dark: t.dark,
    colors: { primary: t.color.primary, background: t.color.canvas, card: t.color.surface, text: t.color.fg, border: t.color.line, notification: t.color.danger },
    fonts: { regular: f('400', t.fonts.regular), medium: f('500', t.fonts.medium), bold: f('700', t.fonts.bold), heavy: f('700', t.fonts.bold) },
  }
}

/** Screen options for stacks and tabs that match the theme. */
export function screenOptions(t: KilnTokens) {
  return {
    headerStyle: { backgroundColor: t.color.surface },
    headerTintColor: t.color.fg,
    headerTitleStyle: { color: t.color.fg, ...font(t, 'semibold') },
    headerShadowVisible: false,
    contentStyle: { backgroundColor: t.color.canvas },
    tabBarActiveTintColor: t.color.primaryInk,
    tabBarInactiveTintColor: t.color.muted,
    tabBarStyle: { backgroundColor: t.color.surface, borderTopColor: t.color.line },
    tabBarLabelStyle: { ...font(t, 'semibold'), fontSize: 11 },
  }
}

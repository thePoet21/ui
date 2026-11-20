import { useMemo, useState, type ReactNode } from 'react'
import { StyleSheet, useColorScheme, View } from 'react-native'
import { presets, resolveTokens, type KilnTheme } from '@kiln/core'
import { KilnContext, type KilnContextValue, type KilnExporter } from './theme'
import { ToastHost } from './overlay/Toast'
import { ConfirmHost } from './overlay/Confirm'

export interface KilnProviderProps {
  children: ReactNode
  /** The same theme object your web system uses. */
  theme?: KilnTheme
  /** Excel/PDF engine: `import { kilnExporter } from '@kiln/native/export'`. */
  exporter?: KilnExporter
  /** Called when the theme changes at runtime (persist it with AsyncStorage/SecureStore). */
  onThemeChange?: (theme: KilnTheme) => void
}

/**
 * Root provider for native apps: resolves the theme for the device colour mode,
 * and mounts toasts + confirm dialogs. Wrap your app once (inside SafeAreaProvider).
 */
export function KilnProvider({ children, theme: initial = presets.default, exporter, onThemeChange }: KilnProviderProps) {
  const [theme, setThemeState] = useState<KilnTheme>(initial)
  const initialKey = JSON.stringify(initial)
  const [seen, setSeen] = useState(initialKey)
  if (seen !== initialKey) {
    setSeen(initialKey)
    setThemeState(initial)
  }
  const scheme = useColorScheme()
  const mode = theme.mode ?? 'light'
  const isDark = mode === 'dark' || (mode === 'system' && scheme === 'dark')
  const tokens = useMemo(() => resolveTokens(theme, isDark), [theme, isDark])

  const value = useMemo<KilnContextValue>(
    () => ({
      theme,
      tokens,
      isDark,
      exporter,
      setTheme: (next) =>
        setThemeState((prev) => {
          const v = typeof next === 'function' ? next(prev) : next
          onThemeChange?.(v)
          return v
        }),
    }),
    [theme, tokens, isDark, exporter, onThemeChange],
  )

  return (
    <KilnContext.Provider value={value}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tokens.color.canvas }]}>
        {children}
        <ConfirmHost />
        <ToastHost />
      </View>
    </KilnContext.Provider>
  )
}


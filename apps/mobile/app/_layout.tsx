import { useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { ThemeProvider } from 'expo-router'
import { Stack } from 'expo-router/stack'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { PoetProvider, navigationTheme, screenOptions, usePoet, type PoetTheme } from '@thepoet21/native'
import { poetExporter } from '@thepoet21/native/export'
import { theme as baseTheme } from '../src/shared'

/** Navigation styled from the same Poet theme as the web app. */
function Navigator() {
  const { tokens, isDark } = usePoet()
  const opts = screenOptions(tokens)
  return (
    <ThemeProvider value={navigationTheme(tokens)}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerStyle: opts.headerStyle, headerTintColor: opts.headerTintColor, headerTitleStyle: opts.headerTitleStyle, headerShadowVisible: false, contentStyle: opts.contentStyle }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="invoice/[id]" options={{ title: 'Invoice' }} />
        <Stack.Screen name="invoice/new" options={{ title: 'New invoice', presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  )
}

export default function RootLayout() {
  // Runtime theme changes from Settings live here; persist with AsyncStorage/SecureStore if you like.
  const [theme] = useState<PoetTheme>(baseTheme)
  return (
    <SafeAreaProvider>
      <PoetProvider theme={theme} exporter={poetExporter}>
        <Navigator />
      </PoetProvider>
    </SafeAreaProvider>
  )
}

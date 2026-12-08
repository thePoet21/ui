import { router } from 'expo-router'
import { Pressable, View } from 'react-native'
import { Avatar, Icon, NavList, Screen, Section, Switch, Tabs, Text, presets, usePoet, type PoetTheme, type PresetName } from '@thepoet21/native'
import { nav, system } from '../../src/shared'

/** "More" tab: the web sidebar's navigation (same config) plus appearance settings. */
export default function More() {
  const { theme, setTheme, tokens, isDark } = usePoet()
  const set = (patch: Partial<PoetTheme>) => setTheme((t) => ({ ...t, ...patch }))
  const go = (href: string) => {
    const map: Record<string, string> = { '/': '/', '/invoices': '/invoices', '/reports': '/reports' }
    if (map[href]) router.push(map[href] as never)
  }
  return (
    <Screen>
      <Section>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar name="Admin User" size="lg" status="online" />
          <View style={{ flex: 1 }}>
            <Text variant="heading">Admin User</Text>
            <Text variant="caption" tone="muted">Administrator · {system.name}</Text>
          </View>
        </View>
      </Section>

      <Section title="Navigation" description="Same menu config as the web sidebar" flush>
        <NavList nav={nav} onNavigate={go} />
      </Section>

      <Section title="Appearance" description="Changes apply instantly across the app">
        <Text variant="overline" tone="muted">Preset</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 16 }}>
          {(Object.keys(presets) as PresetName[]).map((name) => {
            const p = presets[name] as PoetTheme
            const on = theme.name === p.name
            return (
              <Pressable key={name} onPress={() => setTheme({ ...p, mode: theme.mode })} accessibilityRole="button" accessibilityState={{ selected: on }} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: tokens.radius.box, borderWidth: on ? 1.5 : 1, borderColor: on ? tokens.color.primary : tokens.color.line }}>
                <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: p.primary }} />
                <Text variant="caption" weight="semibold">{p.name}</Text>
              </Pressable>
            )
          })}
        </View>
        <View style={{ gap: 16 }}>
          <Switch label="Dark mode" description="Or follow the device setting below" checked={isDark} onChange={(v) => set({ mode: v ? 'dark' : 'light' })} />
          <Switch label="Follow device" checked={theme.mode === 'system'} onChange={(v) => set({ mode: v ? 'system' : isDark ? 'dark' : 'light' })} />
          <Switch label="Compact density" checked={theme.density === 'compact'} onChange={(v) => set({ density: v ? 'compact' : 'comfortable' })} />
          <View style={{ gap: 8 }}>
            <Text variant="label">Icon style</Text>
            <Tabs
              variant="segmented"
              value={theme.icons?.style ?? 'duotone'}
              onChange={(v) => set({ icons: { ...theme.icons, style: v } })}
              items={[
                { value: 'line', label: 'Line' },
                { value: 'duotone', label: 'Two-tone' },
                { value: 'bold', label: 'Bold' },
              ]}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 6 }}>
              {['invoice', 'payslip', 'users', 'truck', 'patient', 'room', 'church', 'chart-bar'].map((n) => (
                <Icon key={n} name={n} size={26} />
              ))}
            </View>
          </View>
        </View>
      </Section>
    </Screen>
  )
}

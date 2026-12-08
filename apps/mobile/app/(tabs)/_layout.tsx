import { Tabs } from 'expo-router/js-tabs'
import { screenOptions, tabIcon, usePoet } from '@thepoet21/native'
import { useInvoices } from '../../src/shared'

export default function TabsLayout() {
  const { tokens } = usePoet()
  const o = screenOptions(tokens)
  const overdue = useInvoices().filter((i) => i.status === 'overdue').length
  return (
    <Tabs
      screenOptions={{
        headerStyle: o.headerStyle,
        headerTintColor: o.headerTintColor,
        headerTitleStyle: o.headerTitleStyle,
        headerShadowVisible: false,
        tabBarActiveTintColor: o.tabBarActiveTintColor,
        tabBarInactiveTintColor: o.tabBarInactiveTintColor,
        tabBarStyle: o.tabBarStyle,
        tabBarLabelStyle: o.tabBarLabelStyle,
        sceneStyle: { backgroundColor: tokens.color.canvas },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarIcon: tabIcon('dashboard') }} />
      <Tabs.Screen name="invoices" options={{ title: 'Invoices', tabBarIcon: tabIcon('invoice'), tabBarBadge: overdue || undefined, tabBarBadgeStyle: { backgroundColor: tokens.color.danger } }} />
      <Tabs.Screen name="reports" options={{ title: 'Reports', tabBarIcon: tabIcon('chart-bar') }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: tabIcon('menu') }} />
    </Tabs>
  )
}

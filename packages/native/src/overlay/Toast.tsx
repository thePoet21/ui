import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { Animated, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useToneColors } from '../Badge'
import { Icon } from '../Icon'
import { Text } from '../Text'
import { shadow, usePoet } from '../theme'

export type ToastTone = 'success' | 'error' | 'warning' | 'info'
interface ToastItem {
  id: number
  tone: ToastTone
  title: ReactNode
  description?: ReactNode
  action?: { label: string; onPress: () => void }
  duration: number
}
type ToastInput = Omit<ToastItem, 'id' | 'tone' | 'duration'> & { duration?: number }

let items: ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function push(tone: ToastTone, input: ToastInput | string) {
  const data: ToastInput = typeof input === 'string' ? { title: input } : input
  const item: ToastItem = { id: nextId++, tone, duration: data.duration ?? (tone === 'error' ? 6000 : 3500), ...data }
  items = [...items, item].slice(-3)
  emit()
  return item.id
}

/** Imperative toasts, same API as web: toast.success('Saved'). */
export const toast = {
  success: (t: ToastInput | string) => push('success', t),
  error: (t: ToastInput | string) => push('error', t),
  warning: (t: ToastInput | string) => push('warning', t),
  info: (t: ToastInput | string) => push('info', t),
  dismiss: (id?: number) => {
    items = id == null ? [] : items.filter((i) => i.id !== id)
    emit()
  },
}
export const useToast = () => toast

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
const snap = () => items

const TONE = { success: 'success', error: 'danger', warning: 'warning', info: 'info' } as const
const ICON = { success: 'success', error: 'error', warning: 'warning', info: 'info' } as const

function ToastCard({ item }: { item: ToastItem }) {
  const { tokens: t, isDark } = usePoet()
  const tc = useToneColors()(TONE[item.tone])
  const a = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.spring(a, { toValue: 1, useNativeDriver: true, damping: 18 }).start()
    const timer = setTimeout(() => toast.dismiss(item.id), item.duration)
    return () => clearTimeout(timer)
  }, [a, item.id, item.duration])
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[
        { flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: t.radius.box, backgroundColor: t.color.surface, borderWidth: 1, borderColor: t.color.line },
        shadow(2, isDark),
        { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] },
      ]}
    >
      <Icon name={ICON[item.tone]} size={20} color={tc.fill} />
      <View style={{ flex: 1 }}>
        <Text variant="label" weight="semibold">{item.title}</Text>
        {item.description ? <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>{item.description}</Text> : null}
        {item.action && (
          <Pressable
            onPress={() => {
              item.action!.onPress()
              toast.dismiss(item.id)
            }}
            style={{ marginTop: 6 }}
          >
            <Text variant="caption" tone="primary" weight="semibold">{item.action.label}</Text>
          </Pressable>
        )}
      </View>
      <Pressable onPress={() => toast.dismiss(item.id)} hitSlop={10} accessibilityLabel="Dismiss">
        <Icon name="close" size={16} color={t.color.muted} />
      </Pressable>
    </Animated.View>
  )
}

/** Mounted once by PoetProvider. */
export function ToastHost() {
  const list = useSyncExternalStore(subscribe, snap, snap)
  const insets = useSafeAreaInsets()
  if (!list.length) return null
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 16, gap: 8, alignItems: 'center' }}>
      {list.map((i) => (
        <View key={i.id} style={{ width: '100%', maxWidth: 440 }}>
          <ToastCard item={i} />
        </View>
      ))}
    </View>
  )
}

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Animated, KeyboardAvoidingView, Modal as RNModal, Platform, Pressable, ScrollView, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { IconTile } from '../Badge'
import { Icon, type IconLike } from '../Icon'
import { Text } from '../Text'
import { shadow, useKiln } from '../theme'

export interface SheetProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  /** Left side of the header (e.g. a back button for nested menus). */
  headerLeft?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  /** Scroll the body (default true). Turn off when the child is a FlatList. */
  scroll?: boolean
  /** Max height as a fraction of the screen (default 0.88). */
  maxHeight?: number
  dismissible?: boolean
  contentStyle?: StyleProp<ViewStyle>
}

/** Bottom sheet: the native home for selects, pickers, menus, filters and quick edits. */
export function Sheet({ open, onClose, title, description, headerLeft, children, footer, scroll = true, maxHeight = 0.88, dismissible = true, contentStyle }: SheetProps) {
  const { tokens: t, isDark } = useKiln()
  const insets = useSafeAreaInsets()
  const { height, width } = useWindowDimensions()
  const [visible, setVisible] = useState(open)
  const y = useRef(new Animated.Value(height)).current
  const fade = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (open) {
      setVisible(true)
      y.setValue(height)
      Animated.parallel([
        Animated.spring(y, { toValue: 0, useNativeDriver: true, damping: 22, stiffness: 220 }),
        Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start()
      return
    }
    Animated.parallel([
      Animated.timing(y, { toValue: height, duration: 200, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start()
    // Unmount on a timer rather than the animation callback, which isn't reliable on every platform.
    const t = setTimeout(() => setVisible(false), 230)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const wide = width >= 700
  const Body = scroll ? ScrollView : View

  return (
    <RNModal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={() => {
      if (dismissible) onClose()
    }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: wide ? 'center' : 'flex-end', alignItems: wide ? 'center' : 'stretch' }}>
        <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: t.color.overlay, opacity: fade }}>
          <Pressable style={{ flex: 1 }} onPress={() => dismissible && onClose()} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[
            {
              backgroundColor: t.color.surface,
              maxHeight: height * maxHeight,
              width: wide ? Math.min(560, width - 48) : undefined,
              borderTopLeftRadius: t.radius.card,
              borderTopRightRadius: t.radius.card,
              borderBottomLeftRadius: wide ? t.radius.card : 0,
              borderBottomRightRadius: wide ? t.radius.card : 0,
              paddingBottom: wide ? 0 : insets.bottom,
              transform: [{ translateY: y }],
            },
            shadow(3, isDark),
          ]}
        >
          {!wide && <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: t.color.line, marginTop: 8 }} />}
          {(title || headerLeft) && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: t.color.line }}>
              {headerLeft}
              <View style={{ flex: 1 }}>
                {typeof title === 'string' ? <Text variant="heading">{title}</Text> : title}
                {description ? <Text variant="caption" tone="muted">{description}</Text> : null}
              </View>
              {dismissible && (
                <Pressable onPress={onClose} accessibilityLabel="Close" hitSlop={10} style={{ padding: 4 }}>
                  <Icon name="close" size={20} color={t.color.muted} />
                </Pressable>
              )}
            </View>
          )}
          <Body style={scroll ? { flexGrow: 0 } : { flexShrink: 1 }} contentContainerStyle={scroll ? [{ padding: 16 }, contentStyle] : undefined} keyboardShouldPersistTaps="handled">
            {scroll ? children : <View style={[{ flexShrink: 1 }, contentStyle]}>{children}</View>}
          </Body>
          {footer && <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: t.color.line }}>{footer}</View>}
        </Animated.View>
      </KeyboardAvoidingView>
    </RNModal>
  )
}

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  icon?: IconLike
  children?: ReactNode
  footer?: ReactNode
  dismissible?: boolean
}

/** Centered dialog for forms and decisions. */
export function Modal({ open, onClose, title, description, icon, children, footer, dismissible = true }: ModalProps) {
  const { tokens: t, isDark } = useKiln()
  const { height, width } = useWindowDimensions()
  return (
    <RNModal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => {
      if (dismissible) onClose()
    }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: t.color.overlay }}>
        <Pressable style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} onPress={() => dismissible && onClose()} accessibilityLabel="Close" />
        <View accessibilityViewIsModal style={[{ width: Math.min(520, width - 40), maxHeight: height * 0.88, backgroundColor: t.color.surface, borderRadius: t.radius.card, overflow: 'hidden' }, shadow(3, isDark)]}>
          {(title || icon) && (
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', padding: 16, borderBottomWidth: 1, borderBottomColor: t.color.line }}>
              {icon && <IconTile icon={icon} />}
              <View style={{ flex: 1 }}>
                {typeof title === 'string' ? <Text variant="heading">{title}</Text> : title}
                {description ? <Text variant="caption" tone="muted" style={{ marginTop: 2 }}>{description}</Text> : null}
              </View>
              {dismissible && (
                <Pressable onPress={onClose} accessibilityLabel="Close" hitSlop={10}>
                  <Icon name="close" size={20} color={t.color.muted} />
                </Pressable>
              )}
            </View>
          )}
          <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {footer && <View style={{ flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: t.color.line, backgroundColor: t.color.subtle }}>{footer}</View>}
        </View>
      </KeyboardAvoidingView>
    </RNModal>
  )
}

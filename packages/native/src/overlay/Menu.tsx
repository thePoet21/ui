import { cloneElement, isValidElement, useState, type ReactElement, type ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { Icon, renderIcon, type IconLike } from '../Icon'
import { Text } from '../Text'
import { useKiln } from '../theme'
import { Sheet } from './Sheet'

/* Same entry model as the web Menu, so menus are defined once and work on both. */

export interface MenuItem {
  label: ReactNode
  icon?: IconLike
  onSelect?: () => void
  /** Native: called with the href (e.g. router.push). Web uses links. */
  href?: string
  danger?: boolean
  disabled?: boolean
  hint?: ReactNode
  items?: MenuEntry[]
}
export interface MenuCheckbox {
  type: 'checkbox'
  label: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  icon?: IconLike
  disabled?: boolean
}
export interface MenuRadioGroup<V extends string = string> {
  type: 'radio'
  value: V
  onChange: (value: V) => void
  options: { value: V; label: ReactNode; icon?: IconLike; disabled?: boolean }[]
  label?: ReactNode
}
export type MenuEntry = MenuItem | MenuCheckbox | MenuRadioGroup | 'divider' | { heading: ReactNode }

export interface MenuProps {
  /** Element that opens the menu (Button/IconButton); receives onPress. */
  trigger: ReactElement<{ onPress?: () => void }>
  items: MenuEntry[]
  title?: ReactNode
  /** Handles `href` items (e.g. `(h) => router.push(h)`). */
  onNavigate?: (href: string) => void
}

/** Action menu as a bottom sheet: actions, headings, checkbox/radio items and nested sub-menus. */
export function Menu({ trigger, items, title, onNavigate }: MenuProps) {
  const [open, setOpen] = useState(false)
  const [stack, setStack] = useState<{ title: ReactNode; items: MenuEntry[] }[]>([])
  const close = () => {
    setOpen(false)
    setTimeout(() => setStack([]), 250)
  }
  const level = stack[stack.length - 1]
  const entries = level?.items ?? items
  const trig = isValidElement(trigger)
    ? cloneElement(trigger, {
        onPress: () => {
          trigger.props.onPress?.()
          setOpen(true)
        },
      })
    : trigger
  return (
    <>
      {trig}
      <Sheet
        open={open}
        onClose={close}
        title={level?.title ?? title}
        headerLeft={
          stack.length > 0 ? (
            <Pressable onPress={() => setStack((s) => s.slice(0, -1))} accessibilityLabel="Back" hitSlop={10} style={{ padding: 4 }}>
              <Icon name="chevron-left" size={22} />
            </Pressable>
          ) : undefined
        }
        contentStyle={{ padding: 8 }}
      >
        <MenuList
          entries={entries}
          onClose={close}
          onSub={(it) => setStack((s) => [...s, { title: it.label, items: it.items! }])}
          onNavigate={onNavigate}
        />
      </Sheet>
    </>
  )
}

function MenuList({ entries, onClose, onSub, onNavigate }: { entries: MenuEntry[]; onClose: () => void; onSub: (it: MenuItem) => void; onNavigate?: (href: string) => void }) {
  const { tokens: t } = useKiln()
  const c = t.color
  const row = (pressed: boolean, disabled?: boolean) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: t.radius.box,
    backgroundColor: pressed && !disabled ? c.subtle : 'transparent',
    opacity: disabled ? 0.45 : 1,
  })
  return (
    <View>
      {entries.map((it, i) => {
        if (it === 'divider') return <View key={i} style={{ height: 1, backgroundColor: c.line, marginVertical: 6 }} />
        if ('heading' in it)
          return (
            <Text key={i} variant="overline" tone="muted" style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: 4 }}>
              {it.heading}
            </Text>
          )
        if ('type' in it && it.type === 'checkbox')
          return (
            <Pressable key={i} disabled={it.disabled} onPress={() => it.onChange(!it.checked)} accessibilityRole="checkbox" accessibilityState={{ checked: it.checked, disabled: it.disabled }} style={({ pressed }) => row(pressed, it.disabled)}>
              <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: it.checked ? c.primary : c.line, backgroundColor: it.checked ? c.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {it.checked && <Icon name="check" size={14} color={c.primaryFg} strokeWidth={2.5} />}
              </View>
              {renderIcon(it.icon, c.muted)}
              <Text style={{ flex: 1 }}>{it.label}</Text>
            </Pressable>
          )
        if ('type' in it && it.type === 'radio')
          return (
            <View key={i} accessibilityRole="radiogroup">
              {it.label ? <Text variant="overline" tone="muted" style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: 4 }}>{it.label}</Text> : null}
              {it.options.map((o) => {
                const on = o.value === it.value
                return (
                  <Pressable key={o.value} disabled={o.disabled} onPress={() => it.onChange(o.value)} accessibilityRole="radio" accessibilityState={{ checked: on, disabled: o.disabled }} style={({ pressed }) => row(pressed, o.disabled)}>
                    <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: on ? c.primary : c.line, alignItems: 'center', justifyContent: 'center' }}>
                      {on && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.primary }} />}
                    </View>
                    {renderIcon(o.icon, c.muted)}
                    <Text weight={on ? 'semibold' : 'regular'} style={{ flex: 1 }}>{o.label}</Text>
                  </Pressable>
                )
              })}
            </View>
          )
        const item = it as MenuItem
        const fg = item.danger ? c.dangerInk : c.fg
        return (
          <Pressable
            key={i}
            disabled={item.disabled}
            accessibilityRole="menuitem"
            onPress={() => {
              if (item.items?.length) return onSub(item)
              onClose()
              if (item.href) onNavigate?.(item.href)
              setTimeout(() => item.onSelect?.(), 220)
            }}
            style={({ pressed }) => row(pressed, item.disabled)}
          >
            {renderIcon(item.icon, item.danger ? c.dangerInk : c.muted, 20)}
            <Text style={{ flex: 1, color: fg }}>{item.label}</Text>
            {item.hint ? <Text variant="caption" tone="muted">{item.hint}</Text> : null}
            {item.items?.length ? <Icon name="chevron-right" size={16} color={c.muted} /> : null}
          </Pressable>
        )
      })}
    </View>
  )
}

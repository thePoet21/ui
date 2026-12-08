import { useMemo, useState, type ReactNode } from 'react'
import { FlatList, Pressable, View } from 'react-native'
import { alpha } from '@thepoet21/core'
import { Button } from '../Button'
import { Icon, renderIcon, type IconLike } from '../Icon'
import { Text } from '../Text'
import { usePoet } from '../theme'
import { Sheet } from '../overlay/Sheet'
import { Input, useField, useFieldBox } from './Field'

export interface Option<V extends string | number = string> {
  value: V
  label: string
  description?: string
  icon?: IconLike
  disabled?: boolean
}

interface Base<V extends string | number> {
  options: Option<V>[]
  placeholder?: string
  searchPlaceholder?: string
  disabled?: boolean
  /** Sheet title; defaults to the Field label. */
  title?: string
  /** Show a search box (default: Combobox yes, SelectMenu no). */
  searchable?: boolean
  /** Offer "Add “query”" when nothing matches. */
  onCreate?: (query: string) => void
  clearable?: boolean
  emptyText?: string
}
interface Single<V extends string | number> extends Base<V> {
  multiple?: false
  value: V | null | undefined
  onChange: (v: V | null) => void
}
interface Multi<V extends string | number> extends Base<V> {
  multiple: true
  value: V[]
  onChange: (v: V[]) => void
}
export type SelectProps<V extends string | number> = Single<V> | Multi<V>

/** Searchable picker in a bottom sheet: single or multiple, with add-new. */
export function Combobox<V extends string | number>(props: SelectProps<V>) {
  return <Picker searchable {...props} />
}

/** Styled select for short lists (no search box). */
export function SelectMenu<V extends string | number>(props: SelectProps<V>) {
  return <Picker searchable={false} {...props} />
}

/** Same as SelectMenu — the native kit has no separate "native select". */
export const Select = SelectMenu

function Picker<V extends string | number>(props: SelectProps<V>) {
  const { options, placeholder = 'Select…', searchPlaceholder = 'Search…', disabled, title, searchable, onCreate, clearable, emptyText = 'No matches' } = props
  const { tokens: t } = usePoet()
  const c = t.color
  const f = useField()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const box = useFieldBox(open, disabled)
  const selected: V[] = props.multiple ? props.value : props.value != null ? [props.value] : []
  const [draft, setDraft] = useState<V[]>(selected)

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? options.filter((o) => o.label.toLowerCase().includes(s) || String(o.value).toLowerCase().includes(s)) : options
  }, [q, options])

  const labelFor = (v: V) => options.find((o) => o.value === v)?.label ?? String(v)
  const iconFor = (v: V) => options.find((o) => o.value === v)?.icon

  const openSheet = () => {
    setDraft(selected)
    setQ('')
    setOpen(true)
  }
  const pick = (v: V) => {
    if (props.multiple) setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]))
    else {
      props.onChange(v)
      setOpen(false)
    }
  }

  let shown: ReactNode = <Text tone="muted" numberOfLines={1} style={{ flex: 1 }}>{placeholder}</Text>
  if (selected.length && !props.multiple)
    shown = (
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {renderIcon(iconFor(selected[0]), c.muted)}
        <Text numberOfLines={1} style={{ flex: 1 }}>{labelFor(selected[0])}</Text>
      </View>
    )
  if (selected.length && props.multiple)
    shown = (
      <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingVertical: 6 }}>
        {selected.map((v) => (
          <View key={v} style={{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: alpha(c.primary, 0.12) }}>
            <Text variant="caption" weight="semibold" tone="primary">{labelFor(v)}</Text>
          </View>
        ))}
      </View>
    )

  return (
    <>
      <Pressable onPress={openSheet} disabled={disabled} accessibilityRole="combobox" accessibilityLabel={f?.label ?? title} accessibilityState={{ expanded: open, disabled }} style={box}>
        {shown}
        {clearable && selected.length > 0 ? (
          <Pressable onPress={() => (props.multiple ? props.onChange([]) : props.onChange(null))} hitSlop={8} accessibilityLabel="Clear">
            <Icon name="close" size={16} color={c.muted} />
          </Pressable>
        ) : null}
        <Icon name={searchable ? 'chevrons-up-down' : 'chevron-down'} size={16} color={c.muted} />
      </Pressable>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={title ?? f?.label ?? 'Select'}
        scroll={false}
        footer={
          props.multiple ? (
            <>
              <Button variant="ghost" onPress={() => setDraft([])}>Clear</Button>
              <Button onPress={() => (props.onChange(draft), setOpen(false))}>{`Done${draft.length ? ` (${draft.length})` : ''}`}</Button>
            </>
          ) : undefined
        }
      >
        {searchable && (
          <View style={{ padding: 12, paddingBottom: 4 }}>
            <Input icon="search" value={q} onChangeText={setQ} onClear={() => setQ('')} placeholder={searchPlaceholder} autoCorrect={false} autoFocus />
          </View>
        )}
        <FlatList
          data={list}
          keyExtractor={(o) => String(o.value)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 8 }}
          style={{ flexGrow: 0 }}
          ListEmptyComponent={
            onCreate && q.trim() ? (
              <Pressable onPress={() => (onCreate(q.trim()), setOpen(false))} style={{ padding: 14 }}>
                <Text tone="primary" weight="semibold">Add “{q.trim()}”</Text>
              </Pressable>
            ) : (
              <Text tone="muted" align="center" style={{ padding: 24 }}>{emptyText}</Text>
            )
          }
          renderItem={({ item: o }) => {
            const on = (props.multiple ? draft : selected).includes(o.value)
            return (
              <Pressable
                disabled={o.disabled}
                onPress={() => pick(o.value)}
                accessibilityRole={props.multiple ? 'checkbox' : 'radio'}
                accessibilityState={{ checked: on, disabled: o.disabled }}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 12, borderRadius: t.radius.box, backgroundColor: on ? alpha(c.primary, 0.08) : pressed ? c.subtle : 'transparent', opacity: o.disabled ? 0.45 : 1 })}
              >
                {props.multiple && (
                  <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: on ? c.primary : c.line, backgroundColor: on ? c.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    {on && <Icon name="check" size={14} color={c.primaryFg} strokeWidth={2.6} />}
                  </View>
                )}
                {renderIcon(o.icon, c.muted, 20)}
                <View style={{ flex: 1 }}>
                  <Text weight={on ? 'semibold' : 'regular'}>{o.label}</Text>
                  {o.description ? <Text variant="caption" tone="muted">{o.description}</Text> : null}
                </View>
                {on && !props.multiple && <Icon name="check" size={18} color={c.primaryInk} />}
              </Pressable>
            )
          }}
        />
      </Sheet>
    </>
  )
}

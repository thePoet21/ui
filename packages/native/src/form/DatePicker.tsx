import { useMemo, useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import {
  addMonths,
  alpha,
  formatRange,
  fromISODate,
  isDayDisabled,
  monthGrid,
  rangePresets,
  sameDay,
  startOfMonth,
  toISODate,
  today,
  weekdayLabels,
  type DateRange,
  type ISODate,
} from '@thepoet21/core'
import { Button } from '../Button'
import { Icon } from '../Icon'
import { Text } from '../Text'
import { usePoet } from '../theme'
import { Sheet } from '../overlay/Sheet'
import { useField, useFieldBox } from './Field'

export { toISODate, fromISODate, rangePresets, formatRange, type DateRange, type ISODate } from '@thepoet21/core'

interface CalendarProps {
  month: Date
  onMonthChange: (d: Date) => void
  selected?: Date | null
  range?: { from: Date | null; to: Date | null }
  onPick: (d: Date) => void
  min?: Date
  max?: Date
  isDisabled?: (d: Date) => boolean
  weekStartsOn?: number
  locale?: string
  /** Tap the month title to jump by month/year (date of birth, hire date). */
  jumpers?: boolean
}

/** Month grid used by DatePicker and DateRangePicker. */
export function Calendar({ month, onMonthChange, selected, range, onPick, min, max, isDisabled, weekStartsOn = 1, locale = 'en-GB', jumpers }: CalendarProps) {
  const { tokens: t } = usePoet()
  const c = t.color
  const [jump, setJump] = useState(false)
  const days = monthGrid(month, weekStartsOn)
  const now = today()
  const from = range?.from ?? null
  const to = range?.to ?? null
  const label = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month)

  if (jump) {
    const lo = min?.getFullYear() ?? now.getFullYear() - 100
    const hi = max?.getFullYear() ?? now.getFullYear() + 10
    const years = Array.from({ length: hi - lo + 1 }, (_, i) => hi - i)
    return (
      <View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {Array.from({ length: 12 }, (_, m) => {
            const on = m === month.getMonth()
            return (
              <Pressable key={m} onPress={() => onMonthChange(new Date(month.getFullYear(), m, 1))} style={{ width: '23%', paddingVertical: 10, borderRadius: t.radius.box, alignItems: 'center', backgroundColor: on ? c.primary : c.subtle }}>
                <Text variant="caption" weight="semibold" style={{ color: on ? c.primaryFg : c.fg }}>{new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2024, m, 1))}</Text>
              </Pressable>
            )
          })}
        </View>
        <ScrollView style={{ maxHeight: 180 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {years.map((y) => {
            const on = y === month.getFullYear()
            return (
              <Pressable key={y} onPress={() => onMonthChange(new Date(y, month.getMonth(), 1))} style={{ width: '23%', paddingVertical: 10, borderRadius: t.radius.box, alignItems: 'center', backgroundColor: on ? c.primary : 'transparent', borderWidth: 1, borderColor: on ? c.primary : c.line }}>
                <Text variant="caption" weight="semibold" style={{ color: on ? c.primaryFg : c.fg }}>{y}</Text>
              </Pressable>
            )
          })}
        </ScrollView>
        <Button variant="soft" block style={{ marginTop: 12 }} onPress={() => setJump(false)}>Show days</Button>
      </View>
    )
  }

  const lo = from && to ? (from <= to ? from : to) : null
  const hi = from && to ? (from <= to ? to : from) : null

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <Pressable onPress={() => onMonthChange(addMonths(month, -1))} accessibilityLabel="Previous month" hitSlop={10} style={{ padding: 8 }}>
          <Icon name="chevron-left" size={20} color={c.muted} />
        </Pressable>
        <Pressable onPress={() => jumpers && setJump(true)} disabled={!jumpers} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text variant="heading">{label}</Text>
          {jumpers && <Icon name="chevron-down" size={16} color={c.muted} />}
        </Pressable>
        <Pressable onPress={() => onMonthChange(addMonths(month, 1))} accessibilityLabel="Next month" hitSlop={10} style={{ padding: 8 }}>
          <Icon name="chevron-right" size={20} color={c.muted} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {weekdayLabels(locale, weekStartsOn).map((w, i) => (
          <Text key={i} variant="overline" tone="muted" align="center" style={{ width: `${100 / 7}%`, paddingVertical: 4 }}>{w}</Text>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {days.map((d) => {
          const outside = d.getMonth() !== month.getMonth()
          const off = isDayDisabled(d, min, max, isDisabled)
          const sel = sameDay(d, selected) || sameDay(d, from) || sameDay(d, to)
          const inRange = lo && hi && d > lo && d < hi
          const isToday = sameDay(d, now)
          return (
            <View key={d.toISOString()} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 2, backgroundColor: inRange ? alpha(c.primary, 0.12) : 'transparent' }}>
              <Pressable
                disabled={!!off}
                onPress={() => onPick(d)}
                accessibilityRole="button"
                accessibilityLabel={new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(d)}
                accessibilityState={{ selected: sel, disabled: !!off }}
                style={({ pressed }) => ({ flex: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: sel ? c.primary : pressed ? c.subtle : 'transparent' })}
              >
                <Text
                  numeric
                  weight={sel || isToday ? 'semibold' : 'regular'}
                  style={{ color: sel ? c.primaryFg : off ? alpha(c.muted, 0.4) : isToday ? c.primaryInk : outside ? alpha(c.muted, 0.6) : c.fg, textDecorationLine: off ? 'line-through' : 'none' }}
                >
                  {d.getDate()}
                </Text>
                {isToday && !sel && <View style={{ position: 'absolute', bottom: 5, width: 4, height: 4, borderRadius: 2, backgroundColor: c.primaryInk }} />}
              </Pressable>
            </View>
          )
        })}
      </View>
    </View>
  )
}

interface Common {
  min?: ISODate
  max?: ISODate
  isDisabled?: (d: Date) => boolean
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  locale?: string
  weekStartsOn?: number
  format?: Intl.DateTimeFormatOptions
  title?: string
}

function Trigger({ text, placeholder, open, disabled, onPress, onClear }: { text?: string; placeholder: string; open: boolean; disabled?: boolean; onPress: () => void; onClear?: () => void }) {
  const { tokens: t } = usePoet()
  const f = useField()
  const box = useFieldBox(open, disabled)
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={f?.label} accessibilityHint="Opens a calendar" style={box}>
      <Icon name="calendar" size={18} color={t.color.muted} />
      <Text numberOfLines={1} tone={text ? 'default' : 'muted'} style={{ flex: 1 }}>{text || placeholder}</Text>
      {onClear && text ? (
        <Pressable onPress={onClear} hitSlop={8} accessibilityLabel="Clear date">
          <Icon name="close" size={16} color={t.color.muted} />
        </Pressable>
      ) : null}
    </Pressable>
  )
}

export interface DatePickerProps extends Common {
  value: ISODate | null | undefined
  onChange: (v: ISODate | null) => void
  jumpers?: boolean
}

/** Single date in a bottom-sheet calendar. Value is an ISO string, same as web. */
export function DatePicker({ value, onChange, min, max, isDisabled, placeholder = 'Select date', disabled, clearable = true, locale = 'en-GB', weekStartsOn = 1, format = { day: 'numeric', month: 'short', year: 'numeric' }, jumpers, title }: DatePickerProps) {
  const f = useField()
  const [open, setOpen] = useState(false)
  const sel = value ? fromISODate(value) : null
  const [month, setMonth] = useState(startOfMonth(sel ?? today()))
  const minD = min ? fromISODate(min) : undefined
  const maxD = max ? fromISODate(max) : undefined
  const text = sel ? new Intl.DateTimeFormat(locale, format).format(sel) : undefined
  return (
    <>
      <Trigger text={text} placeholder={placeholder} open={open} disabled={disabled} onPress={() => (setMonth(startOfMonth(sel ?? today())), setOpen(true))} onClear={clearable ? () => onChange(null) : undefined} />
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={title ?? f?.label ?? 'Choose date'}
        footer={
          <>
            {clearable && value ? <Button variant="ghost" onPress={() => (onChange(null), setOpen(false))}>Clear</Button> : null}
            <Button variant="soft" disabled={!!isDayDisabled(today(), minD, maxD, isDisabled)} onPress={() => (onChange(toISODate(today())), setOpen(false))}>Today</Button>
          </>
        }
      >
        <Calendar month={month} onMonthChange={setMonth} selected={sel} onPick={(d) => (onChange(toISODate(d)), setOpen(false))} min={minD} max={maxD} isDisabled={isDisabled} weekStartsOn={weekStartsOn} locale={locale} jumpers={jumpers} />
      </Sheet>
    </>
  )
}

export interface DateRangePickerProps extends Common {
  value: DateRange | null | undefined
  onChange: (v: DateRange | null) => void
  presets?: { label: string; range: () => DateRange }[] | false
}

/** Date range with quick presets and a calendar, in a bottom sheet. */
export function DateRangePicker({ value, onChange, min, max, isDisabled, placeholder = 'Select dates', disabled, clearable = true, locale = 'en-GB', weekStartsOn = 1, format = { day: 'numeric', month: 'short', year: 'numeric' }, presets, title }: DateRangePickerProps) {
  const { tokens: t } = usePoet()
  const f = useField()
  const quick = useMemo(() => (presets === false ? [] : (presets ?? rangePresets(weekStartsOn))), [presets, weekStartsOn])
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<{ from: Date | null; to: Date | null }>({ from: null, to: null })
  const [month, setMonth] = useState(startOfMonth(today()))
  const minD = min ? fromISODate(min) : undefined
  const maxD = max ? fromISODate(max) : undefined
  const active = value ? quick.find((p) => {
    const r = p.range()
    return r.from === value.from && r.to === value.to
  })?.label : undefined
  const text = value ? (active ? `${active} · ${formatRange(value, locale, format)}` : formatRange(value, locale, format)) : undefined

  const show = () => {
    const from = value ? fromISODate(value.from) : null
    const to = value ? fromISODate(value.to) : null
    setDraft({ from, to })
    setMonth(startOfMonth(to ?? today()))
    setOpen(true)
  }
  const pick = (d: Date) => {
    if (!draft.from || draft.to) return setDraft({ from: d, to: null })
    const [a, b] = d < draft.from ? [d, draft.from] : [draft.from, d]
    setDraft({ from: a, to: b })
    onChange({ from: toISODate(a), to: toISODate(b) })
    setOpen(false)
  }
  const fmtD = (d: Date) => new Intl.DateTimeFormat(locale, format).format(d)

  return (
    <>
      <Trigger text={text} placeholder={placeholder} open={open} disabled={disabled} onPress={show} onClear={clearable ? () => onChange(null) : undefined} />
      <Sheet open={open} onClose={() => setOpen(false)} title={title ?? f?.label ?? 'Choose dates'} description={draft.from && !draft.to ? 'Now pick the end date' : draft.from && draft.to ? `${fmtD(draft.from)} – ${fmtD(draft.to)}` : 'Pick a start date, or a quick range'}>
        {quick.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: 12 }}>
            {quick.map((p) => {
              const on = active === p.label
              return (
                <Pressable key={p.label} onPress={() => (onChange(p.range()), setOpen(false))} style={({ pressed }) => ({ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: on ? t.color.primary : t.color.line, backgroundColor: on ? alpha(t.color.primary, 0.1) : pressed ? t.color.subtle : t.color.surface })}>
                  <Text variant="caption" weight="semibold" style={{ color: on ? t.color.primaryInk : t.color.fg }}>{p.label}</Text>
                </Pressable>
              )
            })}
          </ScrollView>
        )}
        <Calendar month={month} onMonthChange={setMonth} range={draft} onPick={pick} min={minD} max={maxD} isDisabled={isDisabled} weekStartsOn={weekStartsOn} locale={locale} />
        {clearable && value ? <Button variant="ghost" block style={{ marginTop: 8 }} onPress={() => (onChange(null), setOpen(false))}>Clear dates</Button> : null}
      </Sheet>
    </>
  )
}

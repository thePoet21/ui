import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'
import { useEscape, useMediaQuery, useOutside } from '../../lib/hooks'
import { ChevronLeft, ChevronRight, XIcon } from '../../icons'
import { Icon } from '../../icons/Icon'
import { useFloating } from '../Menu'
import { useField } from './Field'

/* ------------------------------------------------------------------ */
/* Date helpers live in @thepoet21/core (shared with native). */
import { addDays, addMonths, fromISODate, rangePresets, sameDay, startOfMonth, toISODate, today, type DateRange, type ISODate } from '@thepoet21/core'
export { toISODate, fromISODate, rangePresets, formatRange, type DateRange, type ISODate } from '@thepoet21/core'

/* ------------------------------------------------------------------ */
/* Calendar grid                                                        */

interface CalendarProps {
  month: Date
  onMonthChange: (d: Date) => void
  selected?: Date | null
  range?: { from: Date | null; to: Date | null }
  hover?: Date | null
  onHover?: (d: Date | null) => void
  onPick: (d: Date) => void
  min?: Date
  max?: Date
  isDisabled?: (d: Date) => boolean
  weekStartsOn?: number
  locale?: string
  /** Hide the prev/next arrows on this side (two-month layout). */
  hidePrev?: boolean
  hideNext?: boolean
  /** Show month/year dropdowns for fast jumps (e.g. date of birth). */
  jumpers?: boolean
  focusDate?: Date
  onFocusDate?: (d: Date) => void
}

export function Calendar({
  month,
  onMonthChange,
  selected,
  range,
  hover,
  onHover,
  onPick,
  min,
  max,
  isDisabled,
  weekStartsOn = 1,
  locale = 'en-GB',
  hidePrev,
  hideNext,
  jumpers,
  focusDate,
  onFocusDate,
}: CalendarProps) {
  const grid = useRef<HTMLDivElement>(null)
  const first = startOfMonth(month)
  const offset = (first.getDay() - weekStartsOn + 7) % 7
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i - offset))
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(new Date(2024, 0, 1 + ((i + weekStartsOn - 1 + 7) % 7))))
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first)
  const t = today()

  const disabled = (d: Date) => (min && d < min) || (max && d > max) || !!isDisabled?.(d)

  // Range preview while choosing the end date.
  const from = range?.from ?? null
  const to = range?.to ?? (range?.from && hover ? hover : null)
  const lo = from && to ? (from <= to ? from : to) : null
  const hi = from && to ? (from <= to ? to : from) : null

  useEffect(() => {
    if (!focusDate || !grid.current) return
    grid.current.querySelector<HTMLButtonElement>(`[data-date="${toISODate(focusDate)}"]`)?.focus()
  }, [focusDate])

  const onKey = (e: React.KeyboardEvent, d: Date) => {
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(d, -1),
      ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      PageUp: () => addMonths(d, -1),
      PageDown: () => addMonths(d, 1),
      Home: () => addDays(d, -((d.getDay() - weekStartsOn + 7) % 7)),
      End: () => addDays(d, 6 - ((d.getDay() - weekStartsOn + 7) % 7)),
    }
    const mv = moves[e.key]
    if (!mv) return
    e.preventDefault()
    const next = mv()
    if (next.getMonth() !== month.getMonth() || next.getFullYear() !== month.getFullYear()) onMonthChange(startOfMonth(next))
    onFocusDate?.(next)
  }

  const years = useMemo(() => {
    const lo = min ? min.getFullYear() : t.getFullYear() - 100
    const hi = max ? max.getFullYear() : t.getFullYear() + 10
    return Array.from({ length: hi - lo + 1 }, (_, i) => hi - i)
  }, [min, max, t])

  const navBtn = 'poet-focus grid size-8 place-items-center rounded-ctl text-muted hover:bg-subtle hover:text-fg'

  return (
    <div className="w-[17rem]">
      <div className="mb-2 flex items-center justify-between gap-1">
        {hidePrev ? <span className="size-8" /> : (
          <button type="button" className={navBtn} onClick={() => onMonthChange(addMonths(first, -1))} aria-label="Previous month">
            <ChevronLeft size={16} />
          </button>
        )}
        {jumpers ? (
          <div className="flex items-center gap-1">
            <select
              aria-label="Month"
              value={first.getMonth()}
              onChange={(e) => onMonthChange(new Date(first.getFullYear(), Number(e.target.value), 1))}
              className="poet-focus rounded-ctl bg-transparent px-1 py-1 text-sm font-semibold hover:bg-subtle"
            >
              {Array.from({ length: 12 }, (_, m) => (
                <option key={m} value={m}>
                  {new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2024, m, 1))}
                </option>
              ))}
            </select>
            <select
              aria-label="Year"
              value={first.getFullYear()}
              onChange={(e) => onMonthChange(new Date(Number(e.target.value), first.getMonth(), 1))}
              className="poet-focus rounded-ctl bg-transparent px-1 py-1 text-sm font-semibold hover:bg-subtle"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p className="text-sm font-semibold" aria-live="polite">
            {monthLabel}
          </p>
        )}
        {hideNext ? <span className="size-8" /> : (
          <button type="button" className={navBtn} onClick={() => onMonthChange(addMonths(first, 1))} aria-label="Next month">
            <ChevronRight size={16} />
          </button>
        )}
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-muted">
        {weekdays.map((w, i) => (
          <span key={i} className="py-1">
            {w}
          </span>
        ))}
      </div>
      <div ref={grid} role="grid" className="grid grid-cols-7 gap-y-0.5" onMouseLeave={() => onHover?.(null)}>
        {days.map((d) => {
          const outside = d.getMonth() !== first.getMonth()
          const dis = disabled(d)
          const isSel = sameDay(d, selected) || sameDay(d, from) || sameDay(d, range?.to)
          const inRange = lo && hi && d > lo && d < hi
          const isStart = lo && sameDay(d, lo)
          const isEnd = hi && sameDay(d, hi)
          const focusable = focusDate ? sameDay(d, focusDate) : sameDay(d, selected ?? from ?? t) || (!selected && !from && sameDay(d, t))
          return (
            <div
              key={d.toISOString()}
              className={cn(
                'flex justify-center',
                inRange && 'bg-primary/10',
                isStart && hi && !sameDay(lo, hi) && 'rounded-l-full bg-primary/10',
                isEnd && lo && !sameDay(lo, hi) && 'rounded-r-full bg-primary/10',
              )}
            >
              <button
                type="button"
                data-date={toISODate(d)}
                tabIndex={focusable ? 0 : -1}
                disabled={dis}
                aria-selected={isSel || undefined}
                aria-current={sameDay(d, t) ? 'date' : undefined}
                onClick={() => onPick(d)}
                onMouseEnter={() => onHover?.(d)}
                onKeyDown={(e) => onKey(e, d)}
                className={cn(
                  'poet-focus relative grid size-9 place-items-center rounded-full text-sm tabular-nums transition',
                  outside && 'text-muted/60',
                  dis ? 'cursor-not-allowed text-muted/40 line-through' : !isSel && 'hover:bg-subtle',
                  isSel && 'bg-primary font-semibold text-primary-fg',
                  sameDay(d, t) && !isSel && 'font-semibold text-primary-ink',
                )}
              >
                {d.getDate()}
                {sameDay(d, t) && !isSel && <span className="absolute bottom-1 size-1 rounded-full bg-current" />}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Triggers                                                             */

function Trigger({
  id,
  open,
  onClick,
  text,
  placeholder,
  disabled,
  invalid,
  describedBy,
  onClear,
  className,
  triggerRef,
  icon = 'calendar',
}: {
  id?: string
  open: boolean
  onClick: () => void
  text?: ReactNode
  placeholder: string
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  onClear?: () => void
  className?: string
  triggerRef: React.RefObject<HTMLButtonElement | null>
  icon?: string
}) {
  return (
    <button
      ref={triggerRef}
      id={id}
      type="button"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onClick={onClick}
      className={cn('poet-field flex items-center gap-2 text-left', className)}
    >
      <Icon name={icon} size={16} className="text-muted" />
      <span className={cn('min-w-0 flex-1 truncate', !text && 'text-muted/80')}>{text || placeholder}</span>
      {onClear && text ? (
        <span
          role="button"
          tabIndex={-1}
          aria-label="Clear date"
          onClick={(e) => {
            e.stopPropagation()
            onClear()
          }}
          className="grid size-5 place-items-center rounded text-muted hover:bg-subtle hover:text-fg"
        >
          <XIcon size={12} />
        </span>
      ) : null}
    </button>
  )
}

interface CommonProps {
  min?: ISODate
  max?: ISODate
  /** Extra rule, e.g. no weekends: (d) => d.getDay() === 0 || d.getDay() === 6 */
  isDisabled?: (d: Date) => boolean
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  locale?: string
  weekStartsOn?: number
  className?: string
  /** Display format for the chosen date(s). */
  format?: Intl.DateTimeFormatOptions
}

export interface DatePickerProps extends CommonProps {
  value: ISODate | null | undefined
  onChange: (value: ISODate | null) => void
  /** Month & year dropdowns for far-away dates (date of birth, hire date). */
  jumpers?: boolean
}

/** Single-date dropdown calendar. Value is an ISO date string ("2026-11-17"). */
export function DatePicker({
  value,
  onChange,
  min,
  max,
  isDisabled,
  placeholder = 'Select date',
  disabled,
  clearable = true,
  locale = 'en-GB',
  weekStartsOn = 1,
  className,
  format = { day: 'numeric', month: 'short', year: 'numeric' },
  jumpers,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const { panel, style } = useFloating(open, anchor, 'start')
  const f = useField()
  const sel = value ? fromISODate(value) : null
  const [month, setMonth] = useState(() => startOfMonth(sel ?? today()))
  const [focusDate, setFocusDate] = useState<Date | undefined>()
  const close = () => {
    setOpen(false)
    setFocusDate(undefined)
  }
  useOutside([anchor, panel], close, open)
  useEscape(() => {
    close()
    anchor.current?.focus()
  }, open)

  const minD = min ? fromISODate(min) : undefined
  const maxD = max ? fromISODate(max) : undefined
  const fmt = new Intl.DateTimeFormat(locale, format)

  const toggle = () => {
    if (open) return close()
    setMonth(startOfMonth(sel ?? today()))
    setFocusDate(sel ?? today())
    setOpen(true)
  }
  const pick = (d: Date) => {
    onChange(toISODate(d))
    close()
    anchor.current?.focus()
  }
  const todayDisabled = (minD && today() < minD) || (maxD && today() > maxD) || isDisabled?.(today())

  return (
    <>
      <Trigger
        triggerRef={anchor}
        id={f?.id}
        open={open}
        onClick={toggle}
        text={sel ? fmt.format(sel) : undefined}
        placeholder={placeholder}
        disabled={disabled}
        invalid={f?.invalid}
        describedBy={f?.describedBy}
        onClear={clearable ? () => onChange(null) : undefined}
        className={className}
      />
      {open &&
        createPortal(
          <div ref={panel} style={style} role="dialog" aria-label="Choose date" className="poet-scroll z-[60] overflow-y-auto rounded-box border border-line bg-surface p-3 text-fg shadow-xl shadow-black/10 animate-poet-pop">
            <Calendar
              month={month}
              onMonthChange={setMonth}
              selected={sel}
              onPick={pick}
              min={minD}
              max={maxD}
              isDisabled={isDisabled}
              weekStartsOn={weekStartsOn}
              locale={locale}
              jumpers={jumpers}
              focusDate={focusDate}
              onFocusDate={setFocusDate}
            />
            <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
              <button type="button" disabled={!!todayDisabled} onClick={() => pick(today())} className="poet-focus rounded px-2 py-1 text-sm font-semibold text-primary-ink hover:bg-subtle disabled:opacity-40">
                Today
              </button>
              {clearable && value && (
                <button
                  type="button"
                  onClick={() => {
                    onChange(null)
                    close()
                  }}
                  className="poet-focus rounded px-2 py-1 text-sm text-muted hover:bg-subtle hover:text-fg"
                >
                  Clear
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

export interface DateRangePickerProps extends CommonProps {
  value: DateRange | null | undefined
  onChange: (value: DateRange | null) => void
  /** Quick ranges on the left. `false` hides them. Defaults to rangePresets(). */
  presets?: { label: string; range: () => DateRange }[] | false
  /** Months shown side by side on wide screens (1 or 2). */
  months?: 1 | 2
}

/** Date-range dropdown with quick presets and a two-month calendar. */
export function DateRangePicker({
  value,
  onChange,
  min,
  max,
  isDisabled,
  placeholder = 'Select dates',
  disabled,
  clearable = true,
  locale = 'en-GB',
  weekStartsOn = 1,
  className,
  format = { day: 'numeric', month: 'short', year: 'numeric' },
  presets,
  months = 2,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const { panel, style } = useFloating(open, anchor, 'start')
  const f = useField()
  const wide = useMediaQuery('(min-width: 640px)')
  const showTwo = months === 2 && wide
  const quick = presets === false ? [] : (presets ?? rangePresets(weekStartsOn))

  const [draft, setDraft] = useState<{ from: Date | null; to: Date | null }>({ from: null, to: null })
  const [hover, setHover] = useState<Date | null>(null)
  const [month, setMonth] = useState(() => startOfMonth(today()))
  const close = () => {
    setOpen(false)
    setHover(null)
  }
  useOutside([anchor, panel], close, open)
  useEscape(() => {
    close()
    anchor.current?.focus()
  }, open)

  const minD = min ? fromISODate(min) : undefined
  const maxD = max ? fromISODate(max) : undefined
  const fmt = new Intl.DateTimeFormat(locale, format)
  const label = value ? (value.from === value.to ? fmt.format(fromISODate(value.from)) : `${fmt.format(fromISODate(value.from))} – ${fmt.format(fromISODate(value.to))}`) : undefined
  const activePreset = value ? quick.find((p) => {
    const r = p.range()
    return r.from === value.from && r.to === value.to
  })?.label : undefined

  const toggle = () => {
    if (open) return close()
    const from = value ? fromISODate(value.from) : null
    const to = value ? fromISODate(value.to) : null
    setDraft({ from, to })
    const base = startOfMonth(to ?? today())
    setMonth(showTwo ? addMonths(base, -1) : base)
    setOpen(true)
  }

  const pick = (d: Date) => {
    if (!draft.from || draft.to) {
      setDraft({ from: d, to: null })
      return
    }
    const [a, b] = d < draft.from ? [d, draft.from] : [draft.from, d]
    setDraft({ from: a, to: b })
    onChange({ from: toISODate(a), to: toISODate(b) })
    close()
    anchor.current?.focus()
  }

  const applyPreset = (r: DateRange) => {
    onChange(r)
    close()
    anchor.current?.focus()
  }

  return (
    <>
      <Trigger
        triggerRef={anchor}
        id={f?.id}
        open={open}
        onClick={toggle}
        text={activePreset ? <><span className="font-medium">{activePreset}</span> <span className="text-muted">· {label}</span></> : label}
        placeholder={placeholder}
        disabled={disabled}
        invalid={f?.invalid}
        describedBy={f?.describedBy}
        onClear={clearable ? () => onChange(null) : undefined}
        className={className}
        icon="calendar"
      />
      {open &&
        createPortal(
          <div ref={panel} style={style} role="dialog" aria-label="Choose date range" className="poet-scroll z-[60] flex max-w-[calc(100vw-1rem)] flex-col overflow-y-auto rounded-box border border-line bg-surface text-fg shadow-xl shadow-black/10 animate-poet-pop sm:flex-row">
            {quick.length > 0 && (
              <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line p-2 sm:w-40 sm:flex-col sm:overflow-visible sm:border-b-0 sm:border-r">
                {quick.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p.range())}
                    className={cn(
                      'poet-focus shrink-0 whitespace-nowrap rounded-[calc(var(--poet-radius-box)-2px)] px-2.5 py-1.5 text-left text-sm transition',
                      activePreset === p.label ? 'bg-primary/10 font-semibold text-primary-ink' : 'hover:bg-subtle',
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
            <div className="p-3">
              <div className="flex gap-6">
                <Calendar
                  month={month}
                  onMonthChange={setMonth}
                  range={draft}
                  hover={hover}
                  onHover={setHover}
                  onPick={pick}
                  min={minD}
                  max={maxD}
                  isDisabled={isDisabled}
                  weekStartsOn={weekStartsOn}
                  locale={locale}
                  hideNext={showTwo}
                />
                {showTwo && (
                  <Calendar
                    month={addMonths(month, 1)}
                    onMonthChange={(m) => setMonth(addMonths(m, -1))}
                    range={draft}
                    hover={hover}
                    onHover={setHover}
                    onPick={pick}
                    min={minD}
                    max={maxD}
                    isDisabled={isDisabled}
                    weekStartsOn={weekStartsOn}
                    locale={locale}
                    hidePrev
                  />
                )}
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-2 text-sm">
                <span className="text-muted">
                  {draft.from && !draft.to ? 'Now pick the end date' : draft.from && draft.to ? `${fmt.format(draft.from)} – ${fmt.format(draft.to)}` : 'Pick a start date'}
                </span>
                {clearable && value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange(null)
                      close()
                    }}
                    className="poet-focus rounded px-2 py-1 text-muted hover:bg-subtle hover:text-fg"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

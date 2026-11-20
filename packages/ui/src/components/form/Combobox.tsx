import { createPortal } from 'react-dom'
import { useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useEscape, useOutside, useStableId } from '../../lib/hooks'
import { CheckIcon, ChevronDown, ChevronsUpDown, SearchIcon, XIcon } from '../../icons'
import { renderIcon } from '../Button'
import { useFloating } from '../Menu'
import { useField } from './Field'
import type { Option } from './Inputs'

interface BaseProps<V extends string | number> {
  options: Option<V>[]
  placeholder?: string
  searchPlaceholder?: string
  disabled?: boolean
  className?: string
  /** Show a search box (default true). SelectMenu turns it off. */
  searchable?: boolean
  /** Show "Add “query”" when nothing matches (searchable only). */
  onCreate?: (query: string) => void
  emptyText?: ReactNode
}
interface SingleProps<V extends string | number> extends BaseProps<V> {
  multiple?: false
  value: V | null | undefined
  onChange: (v: V | null) => void
  clearable?: boolean
}
interface MultiProps<V extends string | number> extends BaseProps<V> {
  multiple: true
  value: V[]
  onChange: (v: V[]) => void
  clearable?: boolean
}
export type ComboboxProps<V extends string | number> = SingleProps<V> | MultiProps<V>

const text = (n: ReactNode) => (typeof n === 'string' || typeof n === 'number' ? String(n) : '')

/** Searchable select: single or multiple, keyboard navigable, portalled list. */
export function Combobox<V extends string | number>(props: MultiProps<V>): ReactElement
export function Combobox<V extends string | number>(props: SingleProps<V>): ReactElement
export function Combobox<V extends string | number>(props: ComboboxProps<V>): ReactElement {
  const { options, placeholder = 'Select…', searchPlaceholder = 'Search…', disabled, className, onCreate, emptyText = 'No matches', searchable = true } = props
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const anchor = useRef<HTMLButtonElement>(null)
  const { panel, style } = useFloating(open, anchor, 'start', 'anchor')
  const f = useField()
  const listId = useStableId('cbx')
  const close = () => {
    setOpen(false)
    setQ('')
  }
  useOutside([anchor, panel], close, open)
  useEscape(close, open)

  const selected: V[] = props.multiple ? props.value : props.value != null ? [props.value] : []
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? options.filter((o) => text(o.label).toLowerCase().includes(s) || String(o.value).toLowerCase().includes(s)) : options
  }, [q, options])

  const openList = () => {
    const i = options.findIndex((o) => o.value === selected[0])
    setActive(i >= 0 ? i : 0)
    setOpen(true)
  }

  const toggle = (v: V) => {
    if (props.multiple) {
      props.onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v])
    } else {
      props.onChange(v)
      close()
      anchor.current?.focus()
    }
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(filtered.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setActive(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setActive(filtered.length - 1)
    } else if (e.key === 'Enter' || (!searchable && e.key === ' ')) {
      e.preventDefault()
      const o = filtered[active]
      if (o && !o.disabled) toggle(o.value)
      else if (!o && onCreate && q.trim()) {
        onCreate(q.trim())
        setQ('')
      }
    } else if (e.key === 'Tab') close()
    else if (!searchable && e.key.length === 1) {
      // Type-ahead: jump to the next option starting with the typed letter.
      const k = e.key.toLowerCase()
      const start = (active + 1) % filtered.length
      const order = [...filtered.slice(start), ...filtered.slice(0, start)]
      const hit = order.find((o) => text(o.label).toLowerCase().startsWith(k))
      if (hit) setActive(filtered.indexOf(hit))
    }
  }

  const onTriggerKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || ((e.key === 'Enter' || e.key === ' ') && !searchable)) {
        e.preventDefault()
        openList()
      }
      return
    }
    if (!searchable) onKey(e)
  }

  const optionFor = (v: V) => options.find((o) => o.value === v)
  const labelFor = (v: V) => optionFor(v)?.label ?? String(v)

  return (
    <>
      <button
        ref={anchor}
        id={f?.id}
        type="button"
        role={searchable ? undefined : 'combobox'}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && !searchable && filtered[active] ? `${listId}-${active}` : undefined}
        aria-invalid={f?.invalid || undefined}
        aria-describedby={f?.describedBy}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onTriggerKey}
        className={cn('kiln-field flex items-center gap-2 text-left', props.multiple && selected.length && '!py-1.5', className)}
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          {!selected.length && <span className="truncate text-muted/80">{placeholder}</span>}
          {!props.multiple && selected.length > 0 && (
            <span className="flex min-w-0 items-center gap-2">
              {optionFor(selected[0])?.icon && <span className="text-muted">{renderIcon(optionFor(selected[0])!.icon, 'size-4')}</span>}
              <span className="truncate">{labelFor(selected[0])}</span>
            </span>
          )}
          {props.multiple &&
            selected.map((v) => (
              <span key={v} className="inline-flex items-center gap-1 rounded-md bg-primary/10 py-0.5 pl-2 pr-1 text-xs font-medium text-primary-ink">
                {labelFor(v)}
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label="Remove"
                  onClick={(e) => {
                    e.stopPropagation()
                    toggle(v)
                  }}
                  className="grid size-4 place-items-center rounded hover:bg-primary/20"
                >
                  <XIcon size={10} />
                </span>
              </span>
            ))}
        </span>
        {props.clearable && selected.length > 0 ? (
          <span
            role="button"
            tabIndex={-1}
            aria-label="Clear"
            onClick={(e) => {
              e.stopPropagation()
              if (props.multiple) props.onChange([])
              else props.onChange(null)
            }}
            className="grid size-5 place-items-center rounded text-muted hover:bg-subtle hover:text-fg"
          >
            <XIcon size={12} />
          </span>
        ) : null}
        {searchable ? <ChevronsUpDown size={14} className="shrink-0 text-muted" /> : <ChevronDown size={16} className={cn('shrink-0 text-muted transition-transform', open && 'rotate-180')} />}
      </button>
      {open &&
        createPortal(
          <div ref={panel} style={style} className="kiln-scroll z-[60] overflow-y-auto rounded-box border border-line bg-surface text-sm text-fg shadow-xl shadow-black/10 animate-kiln-pop">
            {searchable && (
              <div className="flex items-center gap-2 border-b border-line px-3">
                <SearchIcon size={14} className="text-muted" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value)
                    setActive(0)
                  }}
                  onKeyDown={onKey}
                  placeholder={searchPlaceholder}
                  className="h-10 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted/70"
                  role="combobox"
                  aria-expanded
                  aria-controls={listId}
                  aria-activedescendant={filtered[active] ? `${listId}-${active}` : undefined}
                />
              </div>
            )}
            <ul id={listId} role="listbox" aria-multiselectable={props.multiple || undefined} className="kiln-scroll max-h-64 overflow-y-auto p-1">
              {filtered.map((o, i) => {
                const isSel = selected.includes(o.value)
                return (
                  <li
                    key={o.value}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={isSel}
                    aria-disabled={o.disabled || undefined}
                    onMouseEnter={() => setActive(i)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => !o.disabled && toggle(o.value)}
                    ref={(el) => {
                      if (el && i === active) el.scrollIntoView({ block: 'nearest' })
                    }}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-[calc(var(--kiln-radius-box)-2px)] px-2.5 py-2',
                      i === active && 'bg-subtle',
                      o.disabled && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    {props.multiple && (
                      <span className={cn('grid size-4 shrink-0 place-items-center rounded-[4px] border', isSel ? 'border-primary bg-primary text-primary-fg' : 'border-line')}>
                        {isSel && <CheckIcon size={12} />}
                      </span>
                    )}
                    {o.icon && <span className="text-muted">{renderIcon(o.icon, 'size-4')}</span>}
                    <span className="min-w-0 flex-1">
                      <span className={cn('block truncate', isSel && 'font-semibold')}>{o.label}</span>
                      {o.description && <span className="block truncate text-xs text-muted">{o.description}</span>}
                    </span>
                    {isSel && !props.multiple && <CheckIcon size={14} className="shrink-0 text-primary-ink" />}
                  </li>
                )
              })}
              {!filtered.length &&
                (onCreate && q.trim() ? (
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        onCreate(q.trim())
                        setQ('')
                      }}
                      className="w-full rounded px-2.5 py-2 text-left text-primary-ink hover:bg-subtle"
                    >
                      Add “{q.trim()}”
                    </button>
                  </li>
                ) : (
                  <li className="px-2.5 py-6 text-center text-muted">{emptyText}</li>
                ))}
            </ul>
          </div>,
          document.body,
        )}
    </>
  )
}

/**
 * Styled select without a search box, for short lists (status, priority, branch).
 * Same look and keyboard support as Combobox, including type-ahead letters.
 */
export function SelectMenu<V extends string | number>(props: MultiProps<V>): ReactElement
export function SelectMenu<V extends string | number>(props: SingleProps<V>): ReactElement
export function SelectMenu<V extends string | number>(props: ComboboxProps<V>): ReactElement {
  return props.multiple ? <Combobox searchable={false} {...props} /> : <Combobox searchable={false} {...props} />
}

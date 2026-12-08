import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../lib/cn'
import { useEscape, useStableId } from '../lib/hooks'
import { CheckIcon, ChevronRight, Dot } from '../icons'
import { KLink } from '../theme/PoetProvider'
import { renderIcon, type IconLike } from './Button'

/* ------------------------------------------------------------------ */
/* Floating panel positioned against a trigger; portalled so it is never
   clipped by overflow containers (tables, scroll areas, modals).       */

export function useFloating(open: boolean, anchor: RefObject<HTMLElement | null>, align: 'start' | 'end' = 'start', width?: 'anchor') {
  const [style, setStyle] = useState<CSSProperties>({ position: 'fixed', top: -9999, left: -9999 })
  const panel = useRef<HTMLDivElement>(null)
  const place = useCallback(() => {
    const a = anchor.current
    const p = panel.current
    if (!a) return
    const r = a.getBoundingClientRect()
    const ph = p?.scrollHeight ?? 0
    const pw = width === 'anchor' ? r.width : (p?.offsetWidth ?? 0)
    const below = window.innerHeight - r.bottom - 14
    const above = r.top - 14
    // Below if it fits, else above if it fits, else the roomier side with an inner scroll.
    const placeAbove = ph > below && (ph <= above || above > below)
    const room = placeAbove ? above : below
    const h = Math.min(ph, room)
    const top = placeAbove ? r.top - h - 6 : r.bottom + 6
    let left = align === 'end' ? r.right - pw : r.left
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8))
    setStyle({ position: 'fixed', top, left, maxHeight: room, ...(width === 'anchor' ? { minWidth: r.width } : {}) })
  }, [anchor, align, width])
  useEffect(() => {
    if (!open) return
    place()
    const raf = requestAnimationFrame(place)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, place])
  return { panel, style, place }
}

/* ------------------------------------------------------------------ */
/* Menu entries                                                         */

export interface MenuItem {
  label: ReactNode
  icon?: IconLike
  onSelect?: () => void
  href?: string
  danger?: boolean
  disabled?: boolean
  /** Small trailing text, e.g. a shortcut. */
  hint?: ReactNode
  /** Nested entries: the item opens a sub-menu (hover, click or →). */
  items?: MenuEntry[]
}

/** Toggle that keeps the menu open: "Show archived", "Compact rows". */
export interface MenuCheckbox {
  type: 'checkbox'
  label: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  icon?: IconLike
  disabled?: boolean
}

/** One-of-many choice that keeps the menu open: sort order, view, status filter. */
export interface MenuRadioGroup<V extends string = string> {
  type: 'radio'
  value: V
  onChange: (value: V) => void
  options: { value: V; label: ReactNode; icon?: IconLike; disabled?: boolean }[]
  /** Optional heading shown above the options. */
  label?: ReactNode
}

export type MenuEntry = MenuItem | MenuCheckbox | MenuRadioGroup | 'divider' | { heading: ReactNode }

const ITEM =
  'flex w-full items-center gap-2.5 rounded-[calc(var(--poet-radius-box)-2px)] px-2.5 py-2 text-left outline-none transition'
const PANEL = 'poet-scroll z-[60] overflow-y-auto rounded-box border border-line bg-surface p-1 text-sm text-fg shadow-xl shadow-black/10 animate-poet-pop'

interface PanelProps {
  entries: MenuEntry[]
  menuId: string
  close: () => void
  /** Close this (sub) panel only and return focus to its parent item. */
  back?: () => void
  width: string
  className?: string
  style: CSSProperties
  panelRef?: RefObject<HTMLDivElement | null>
  autoFocus?: boolean
}

function focusables(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-menu-item]:not([aria-disabled="true"])'))
}

function MenuPanel({ entries, menuId, close, back, width, className, style, panelRef, autoFocus }: PanelProps) {
  const own = useRef<HTMLDivElement>(null)
  const ref = panelRef ?? own
  const [sub, setSub] = useState<{ index: number; rect: DOMRect } | null>(null)
  const itemRefs = useRef<Record<number, HTMLButtonElement | null>>({})

  useEffect(() => {
    if (autoFocus) requestAnimationFrame(() => ref.current && focusables(ref.current)[0]?.focus())
  }, [autoFocus, ref])

  const openSub = (index: number, focus = false) => {
    const el = itemRefs.current[index]
    if (!el) return
    setSub({ index, rect: el.getBoundingClientRect() })
    if (focus) setTimeout(() => document.querySelector<HTMLElement>(`[data-menu-sub="${menuId}-${index}"] [data-menu-item]`)?.focus(), 30)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!ref.current || !ref.current.contains(e.target as Node)) return
    const els = focusables(ref.current)
    const i = els.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      els[(i + 1) % els.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      els[(i - 1 + els.length) % els.length]?.focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      els[0]?.focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      els[els.length - 1]?.focus()
    } else if (e.key === 'ArrowRight') {
      const idx = Number((document.activeElement as HTMLElement)?.dataset.subIndex)
      if (!Number.isNaN(idx)) {
        e.preventDefault()
        openSub(idx, true)
      }
    } else if (e.key === 'ArrowLeft' && back) {
      e.preventDefault()
      back()
    } else if (e.key === 'Tab') close()
  }

  return (
    <div ref={ref} style={style} role="menu" data-poet-menu={menuId} onKeyDown={onKeyDown} className={cn(PANEL, width, className)}>
      {entries.map((it, i) => {
        if (it === 'divider') return <div key={i} role="separator" className="my-1 h-px bg-line" />
        if ('heading' in it) return <p key={i} className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{it.heading}</p>

        if ('type' in it && it.type === 'checkbox') {
          return (
            <button
              key={i}
              type="button"
              role="menuitemcheckbox"
              aria-checked={it.checked}
              aria-disabled={it.disabled || undefined}
              data-menu-item
              onMouseEnter={() => setSub(null)}
              onClick={() => !it.disabled && it.onChange(!it.checked)}
              className={cn(ITEM, it.disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-subtle focus:bg-subtle')}
            >
              <span
                className={cn(
                  'grid size-4 shrink-0 place-items-center rounded-[4px] border transition',
                  it.checked ? 'border-primary bg-primary text-primary-fg' : 'border-line bg-surface',
                )}
              >
                {it.checked && <CheckIcon size={12} />}
              </span>
              {it.icon && <span className="text-muted">{renderIcon(it.icon, 'size-4')}</span>}
              <span className="flex-1">{it.label}</span>
            </button>
          )
        }

        if ('type' in it && it.type === 'radio') {
          return (
            <div key={i} role="group">
              {it.label && <p className="px-2.5 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{it.label}</p>}
              {it.options.map((o) => {
                const on = o.value === it.value
                return (
                  <button
                    key={o.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={on}
                    aria-disabled={o.disabled || undefined}
                    data-menu-item
                    onMouseEnter={() => setSub(null)}
                    onClick={() => !o.disabled && it.onChange(o.value)}
                    className={cn(ITEM, o.disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-subtle focus:bg-subtle', on && 'font-semibold')}
                  >
                    <span className={cn('grid size-4 shrink-0 place-items-center rounded-full border transition', on ? 'border-primary text-primary-ink' : 'border-line')}>
                      {on && <Dot size={14} />}
                    </span>
                    {o.icon && <span className="text-muted">{renderIcon(o.icon, 'size-4')}</span>}
                    <span className="flex-1">{o.label}</span>
                  </button>
                )
              })}
            </div>
          )
        }

        const item = it as MenuItem
        const tone = item.disabled
          ? 'cursor-not-allowed opacity-50'
          : item.danger
            ? 'text-danger-ink hover:bg-danger/10 focus:bg-danger/10'
            : 'hover:bg-subtle focus:bg-subtle'
        const inner = (
          <>
            {item.icon && <span className={cn(!item.danger && 'text-muted')}>{renderIcon(item.icon, 'size-4')}</span>}
            <span className="flex-1">{item.label}</span>
            {item.hint && <span className="text-xs text-muted">{item.hint}</span>}
            {item.items && <ChevronRight size={14} className="text-muted" />}
          </>
        )

        if (item.items?.length) {
          const isOpen = sub?.index === i
          return (
            <button
              key={i}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              aria-disabled={item.disabled || undefined}
              data-menu-item
              data-sub-index={i}
              onMouseEnter={() => !item.disabled && openSub(i)}
              onClick={() => !item.disabled && openSub(i, true)}
              className={cn(ITEM, tone, isOpen && 'bg-subtle')}
            >
              {inner}
            </button>
          )
        }
        if (item.href && !item.disabled)
          return (
            <KLink key={i} href={item.href} role="menuitem" data-menu-item="" className={cn(ITEM, tone)} onClick={close} onMouseEnter={() => setSub(null)}>
              {inner}
            </KLink>
          )
        return (
          <button
            key={i}
            type="button"
            role="menuitem"
            aria-disabled={item.disabled || undefined}
            data-menu-item
            onMouseEnter={() => setSub(null)}
            className={cn(ITEM, tone)}
            onClick={() => {
              if (item.disabled) return
              close()
              item.onSelect?.()
            }}
          >
            {inner}
          </button>
        )
      })}

      {sub && (entries[sub.index] as MenuItem)?.items && (
        <SubPanel
          key={sub.index}
          entries={(entries[sub.index] as MenuItem).items!}
          rect={sub.rect}
          menuId={menuId}
          subKey={`${menuId}-${sub.index}`}
          width={width}
          close={close}
          back={() => {
            const i = sub.index
            setSub(null)
            itemRefs.current[i]?.focus()
          }}
        />
      )}
    </div>
  )
}

/** A nested panel placed beside its parent item (flips left near the screen edge). */
function SubPanel({ entries, rect, menuId, subKey, width, close, back }: { entries: MenuEntry[]; rect: DOMRect; menuId: string; subKey: string; width: string; close: () => void; back: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState<CSSProperties>({ position: 'fixed', top: rect.top - 5, left: rect.right + 4, visibility: 'hidden' })
  useLayoutEffect(() => {
    const p = ref.current
    if (!p) return
    const pw = p.offsetWidth
    const ph = p.offsetHeight
    let left = rect.right + 4
    if (left + pw > window.innerWidth - 8) left = Math.max(8, rect.left - pw - 4)
    const top = Math.max(8, Math.min(rect.top - 5, window.innerHeight - ph - 8))
    setStyle({ position: 'fixed', top, left })
  }, [rect])
  return createPortal(
    <div data-menu-sub={subKey}>
      <MenuPanel entries={entries} menuId={menuId} close={close} back={back} width={width} style={style} panelRef={ref} />
    </div>,
    document.body,
  )
}

export interface MenuProps {
  /** The trigger element (a Button/IconButton). It receives onClick + aria props. */
  trigger: ReactElement<Record<string, unknown>>
  items: MenuEntry[]
  align?: 'start' | 'end'
  className?: string
  /** Custom panel content instead of items (e.g. notifications list, user card). */
  children?: ReactNode
  width?: string
}

/**
 * Dropdown menu: actions, links, headings, dividers, checkbox and radio items
 * (which keep the menu open) and nested sub-menus.
 */
export function Menu({ trigger, items, align = 'end', className, children, width = 'w-56' }: MenuProps) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLSpanElement>(null)
  const { panel, style } = useFloating(open, anchor, align)
  const menuId = useStableId('menu')
  const close = useCallback(() => setOpen(false), [])
  useEscape(close, open)

  // Outside click: the root panel and any sub-menu panels (separate portals) count as inside.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element
      if (anchor.current?.contains(t) || t.closest?.(`[data-poet-menu="${menuId}"]`) || panel.current?.contains(t)) return
      close()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open, menuId, close, panel])

  const trig = isValidElement(trigger)
    ? cloneElement(trigger, {
        onClick: (e: React.MouseEvent) => {
          ;(trigger.props.onClick as ((e: React.MouseEvent) => void) | undefined)?.(e)
          e.stopPropagation()
          setOpen((o) => !o)
        },
        'aria-haspopup': 'menu',
        'aria-expanded': open,
      })
    : trigger

  return (
    <>
      <span ref={anchor} className="inline-flex">
        {trig}
      </span>
      {open &&
        createPortal(
          children ? (
            <div ref={panel} style={style} role="dialog" data-poet-menu={menuId} className={cn(PANEL, width, className)}>
              {children}
            </div>
          ) : (
            <MenuPanel entries={items} menuId={menuId} close={close} width={width} className={className} style={style} panelRef={panel} autoFocus />
          ),
          document.body,
        )}
    </>
  )
}

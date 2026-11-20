import { useCallback, useEffect, useId, useRef, useState, type RefObject } from 'react'

/** Controlled-or-uncontrolled state helper. */
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = useState<T>(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? (value as T) : inner
  const set = useCallback(
    (v: T) => {
      if (!isControlled) setInner(v)
      onChange?.(v)
    },
    [isControlled, onChange],
  )
  return [current, set] as const
}

/** Calls `handler` on pointerdown outside every ref passed. */
export function useOutside(refs: RefObject<HTMLElement | null>[], handler: () => void, active = true) {
  const saved = useRef(handler)
  saved.current = handler
  const refsRef = useRef(refs)
  refsRef.current = refs
  useEffect(() => {
    if (!active) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (refsRef.current.every((r) => !r.current || !r.current.contains(t))) saved.current()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [active])
}

/*
 * Escape closes only the top-most open layer (a dropdown inside a modal closes
 * first, the modal on the next press). Layers register in opening order.
 */
const escapeStack: { current: () => void }[] = []
let escapeBound = false
function onEscapeKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !escapeStack.length) return
  e.preventDefault()
  escapeStack[escapeStack.length - 1].current()
}

export function useEscape(handler: () => void, active = true) {
  const saved = useRef(handler)
  saved.current = handler
  useEffect(() => {
    if (!active) return
    const entry = saved
    escapeStack.push(entry)
    if (!escapeBound) {
      document.addEventListener('keydown', onEscapeKey)
      escapeBound = true
    }
    return () => {
      const i = escapeStack.lastIndexOf(entry)
      if (i >= 0) escapeStack.splice(i, 1)
    }
  }, [active])
}

let lockCount = 0
let savedOverflow = ''
/** Locks body scroll while any overlay is open (ref-counted for stacked overlays). */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    if (lockCount === 0) {
      savedOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
    }
    lockCount++
    return () => {
      lockCount--
      if (lockCount === 0) document.body.style.overflow = savedOverflow
    }
  }, [active])
}

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Keeps Tab focus inside `ref` while active and restores focus on close. */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    if (!active || !ref.current) return
    const root = ref.current
    const previously = document.activeElement as HTMLElement | null
    const first = root.querySelector<HTMLElement>('[data-autofocus]') ?? root.querySelector<HTMLElement>(FOCUSABLE)
    ;(first ?? root).focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null)
      if (!items.length) return e.preventDefault()
      const firstEl = items[0]
      const lastEl = items[items.length - 1]
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault()
        lastEl.focus()
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault()
        firstEl.focus()
      }
    }
    root.addEventListener('keydown', onKey)
    return () => {
      root.removeEventListener('keydown', onKey)
      previously?.focus?.({ preventScroll: true })
    }
  }, [active, ref])
}

/** Keeps a component mounted for `ms` after `open` turns false, so exit styles can play. */
export function usePresence(open: boolean, ms = 160) {
  const [mounted, setMounted] = useState(open)
  useEffect(() => {
    if (open) {
      setMounted(true)
      return
    }
    const t = setTimeout(() => setMounted(false), ms)
    return () => clearTimeout(t)
  }, [open, ms])
  return mounted || open
}

export function useStableId(prefix = 'kiln') {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false))
  useEffect(() => {
    const mql = window.matchMedia(query)
    const on = () => setMatches(mql.matches)
    on()
    mql.addEventListener('change', on)
    return () => mql.removeEventListener('change', on)
  }, [query])
  return matches
}

export function useDebounced<T>(value: T, ms = 250) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
} from 'react'
import { useMediaQuery } from '../lib/hooks'
import { presets, themeToVars, type PoetTheme } from './theme'
import { ToastViewport, ToastProvider } from '../components/overlay/Toast'
import { ConfirmProvider } from '../components/overlay/Confirm'

/** Any router's link: react-router <Link to>, Inertia <Link href>, Next <Link href>… adapt to `href`. */
export type LinkComponent = ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>

const DefaultLink: LinkComponent = (props) => <a {...props} />

interface PoetContextValue {
  theme: PoetTheme
  setTheme: (next: PoetTheme | ((t: PoetTheme) => PoetTheme)) => void
  isDark: boolean
  Link: LinkComponent
  /** Path used to highlight the active nav item (pass your router's location). */
  currentPath: string
}

const PoetContext = createContext<PoetContextValue | null>(null)

export function usePoet() {
  const ctx = useContext(PoetContext)
  if (!ctx) throw new Error('Poet components must be rendered inside <PoetProvider>.')
  return ctx
}

/** Safe variant for components that work without a provider (falls back to defaults). */
export function usePoetOptional() {
  return useContext(PoetContext)
}

export interface PoetProviderProps {
  children: ReactNode
  theme?: PoetTheme
  /** Link adapter for your router. Defaults to a plain <a>. */
  linkComponent?: LinkComponent
  /** Current pathname, for active nav highlighting. Defaults to window.location.pathname. */
  currentPath?: string
  /** Persist runtime theme changes (e.g. from a settings page) under this localStorage key. */
  storageKey?: string
}

function readStored(key?: string): Partial<PoetTheme> | null {
  if (!key) return null
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Partial<PoetTheme>) : null
  } catch {
    return null
  }
}

const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/**
 * Root provider: applies the theme as CSS variables on <html>, toggles dark mode,
 * and mounts the toast + confirm services. Wrap your app once.
 */
export function PoetProvider({ children, theme: initial = presets.default, linkComponent, currentPath, storageKey }: PoetProviderProps) {
  const [theme, setThemeState] = useState<PoetTheme>(() => ({ ...initial, ...readStored(storageKey) }))

  // If the system passes a different base theme (e.g. hot-reloaded config), adopt it.
  // Compared by value so an inline `theme={{...}}` object doesn't reset on every render.
  const initialKey = JSON.stringify(initial)
  const [seenKey, setSeenKey] = useState(initialKey)
  if (seenKey !== initialKey) {
    setSeenKey(initialKey)
    setThemeState({ ...initial, ...readStored(storageKey) })
  }

  const setTheme = useCallback(
    (next: PoetTheme | ((t: PoetTheme) => PoetTheme)) => {
      setThemeState((prev) => {
        const value = typeof next === 'function' ? next(prev) : next
        if (storageKey) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(value))
          } catch {
            /* storage unavailable: theme still applies for this session */
          }
        }
        return value
      })
    },
    [storageKey],
  )

  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const mode = theme.mode ?? 'light'
  const isDark = mode === 'dark' || (mode === 'system' && prefersDark)

  useIso(() => {
    const root = document.documentElement
    const vars = themeToVars(theme, isDark)
    const applied = Object.keys(vars)
    for (const [k, val] of Object.entries(vars)) root.style.setProperty(k, val)
    root.classList.toggle('dark', isDark)
    root.dataset.poetSidebar = theme.sidebar ?? 'light'
    root.dataset.poetDensity = theme.density ?? 'comfortable'
    root.dataset.poetIcons = theme.icons?.style ?? 'duotone'
    return () => {
      for (const k of applied) root.style.removeProperty(k)
    }
  }, [theme, isDark])

  const [path, setPath] = useState(() => (typeof window !== 'undefined' ? window.location.pathname : '/'))
  useEffect(() => {
    if (currentPath !== undefined) return
    const on = () => setPath(window.location.pathname)
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [currentPath])

  const value = useMemo<PoetContextValue>(
    () => ({ theme, setTheme, isDark, Link: linkComponent ?? DefaultLink, currentPath: currentPath ?? path }),
    [theme, setTheme, isDark, linkComponent, currentPath, path],
  )

  return (
    <PoetContext.Provider value={value}>
      <ToastProvider>
        <ConfirmProvider>
          {children}
          <ToastViewport />
        </ConfirmProvider>
      </ToastProvider>
    </PoetContext.Provider>
  )
}

/** Renders the configured router link (or <a>). */
export function KLink(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const ctx = usePoetOptional()
  const L = ctx?.Link ?? DefaultLink
  return <L {...props} />
}

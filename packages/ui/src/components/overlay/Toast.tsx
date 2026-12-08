import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'
import { AlertTriangle, CheckCircle, InfoIcon, XCircle, XIcon } from '../../icons'

export type ToastTone = 'success' | 'error' | 'warning' | 'info'
export interface ToastItem {
  id: number
  tone: ToastTone
  title: ReactNode
  description?: ReactNode
  action?: { label: string; onClick: () => void }
  duration: number
}
type ToastInput = Omit<ToastItem, 'id' | 'tone' | 'duration'> & { duration?: number }

let items: ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function push(tone: ToastTone, input: ToastInput | ReactNode) {
  const data: ToastInput =
    typeof input === 'object' && input !== null && 'title' in (input as object) ? (input as ToastInput) : { title: input as ReactNode }
  const item: ToastItem = { id: nextId++, tone, duration: data.duration ?? (tone === 'error' ? 6000 : 4000), ...data }
  items = [...items, item].slice(-5)
  emit()
  return item.id
}

/**
 * Imperative toasts, callable from anywhere (event handlers, API helpers):
 *   toast.success('Saved')   toast.error({ title: 'Failed', description: err.message })
 */
export const toast = {
  success: (t: ToastInput | ReactNode) => push('success', t),
  error: (t: ToastInput | ReactNode) => push('error', t),
  warning: (t: ToastInput | ReactNode) => push('warning', t),
  info: (t: ToastInput | ReactNode) => push('info', t),
  dismiss: (id?: number) => {
    items = id == null ? [] : items.filter((i) => i.id !== id)
    emit()
  },
}

export const useToast = () => toast

/** Kept for API symmetry; the toast store is global. */
export function ToastProvider({ children }: { children: ReactNode }) {
  return <>{children}</>
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}
const snapshot = () => items

const TONE: Record<ToastTone, { icon: ReactNode; cls: string }> = {
  success: { icon: <CheckCircle size={18} />, cls: 'text-success' },
  error: { icon: <XCircle size={18} />, cls: 'text-danger' },
  warning: { icon: <AlertTriangle size={18} />, cls: 'text-warning' },
  info: { icon: <InfoIcon size={18} />, cls: 'text-info' },
}

function ToastCard({ t }: { t: ToastItem }) {
  useEffect(() => {
    if (t.duration === Infinity) return
    const timer = setTimeout(() => toast.dismiss(t.id), t.duration)
    return () => clearTimeout(timer)
  }, [t.id, t.duration])
  return (
    <div
      role={t.tone === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto flex w-full items-start gap-3 rounded-box border border-line bg-surface p-3.5 pr-2.5 text-sm shadow-lg shadow-black/10 animate-poet-slide-up"
    >
      <span className={cn('mt-0.5 shrink-0', TONE[t.tone].cls)}>{TONE[t.tone].icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-fg">{t.title}</p>
        {t.description && <p className="mt-0.5 text-muted">{t.description}</p>}
        {t.action && (
          <button
            type="button"
            onClick={() => {
              t.action!.onClick()
              toast.dismiss(t.id)
            }}
            className="poet-focus mt-2 rounded text-xs font-semibold text-primary-ink hover:underline"
          >
            {t.action.label}
          </button>
        )}
      </div>
      <button type="button" aria-label="Dismiss" onClick={() => toast.dismiss(t.id)} className="poet-focus grid h-7 w-7 shrink-0 place-items-center rounded-md text-muted hover:bg-subtle hover:text-fg">
        <XIcon size={14} />
      </button>
    </div>
  )
}

/** Mounted once by PoetProvider. */
export function ToastViewport() {
  const list = useSyncExternalStore(subscribe, snapshot, snapshot)
  if (typeof document === 'undefined') return null
  return createPortal(
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
      {list.map((t) => (
        <ToastCard key={t.id} t={t} />
      ))}
    </div>,
    document.body,
  )
}

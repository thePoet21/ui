import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { AlertTriangle, InfoIcon } from '../../icons'
import { Button } from '../Button'
import { Modal } from './Modal'
import { cn } from '../../lib/cn'

export interface ConfirmOptions {
  title: ReactNode
  message?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
  /** Require typing this text before confirming (for destructive bulk actions). */
  typeToConfirm?: string
  /** Run async work; the dialog shows a spinner and stays open until it settles. */
  onConfirm?: () => Promise<unknown> | unknown
}

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void }
let pending: Pending | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/**
 * Promise-based confirmation, callable anywhere:
 *   if (await confirm({ title: 'Delete invoice?', tone: 'danger' })) remove()
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    pending?.resolve(false)
    pending = { ...options, resolve }
    emit()
  })
}

export const useConfirm = () => confirm

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Mounted once by PoetProvider. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const current = useSyncExternalStore(subscribe, () => pending, () => null)
  const [busy, setBusy] = useState(false)
  const [typed, setTyped] = useState('')

  const settle = (ok: boolean) => {
    current?.resolve(ok)
    pending = null
    setTyped('')
    emit()
  }

  const onConfirm = async () => {
    if (!current) return
    if (current.onConfirm) {
      setBusy(true)
      try {
        await current.onConfirm()
      } catch {
        setBusy(false)
        return
      }
      setBusy(false)
    }
    settle(true)
  }

  const danger = current?.tone === 'danger'
  const blocked = !!current?.typeToConfirm && typed !== current.typeToConfirm

  return (
    <>
      {children}
      <Modal
        open={!!current}
        onClose={() => !busy && settle(false)}
        dismissible={!busy}
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => settle(false)} disabled={busy}>
              {current?.cancelLabel ?? 'Cancel'}
            </Button>
            <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={busy} disabled={blocked} data-autofocus={!current?.typeToConfirm || undefined}>
              {current?.confirmLabel ?? (danger ? 'Delete' : 'Confirm')}
            </Button>
          </>
        }
      >
        {current && (
          <div className="flex gap-4">
            <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', danger ? 'bg-danger/10 text-danger' : 'bg-primary/10 text-primary-ink')}>
              {danger ? <AlertTriangle size={20} /> : <InfoIcon size={20} />}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-semibold">{current.title}</h2>
              {current.message && <div className="mt-1 text-sm text-muted">{current.message}</div>}
              {current.typeToConfirm && (
                <label className="mt-4 block text-sm">
                  <span className="text-muted">
                    Type <b className="font-mono text-fg">{current.typeToConfirm}</b> to confirm
                  </span>
                  <input autoFocus data-autofocus value={typed} onChange={(e) => setTyped(e.target.value)} className="poet-field mt-1.5" />
                </label>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

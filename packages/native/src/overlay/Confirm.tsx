import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { TextInput, View } from 'react-native'
import { IconTile } from '../Badge'
import { Button } from '../Button'
import { Text } from '../Text'
import { controlHeight, usePoet } from '../theme'
import { Modal } from './Sheet'

export interface ConfirmOptions {
  title: ReactNode
  message?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'danger' | 'primary'
  /** Require typing this text before confirming (destructive bulk actions). */
  typeToConfirm?: string
  /** Async work; the dialog shows a spinner and stays open until it settles. */
  onConfirm?: () => Promise<unknown> | unknown
}

type Pending = ConfirmOptions & { resolve: (ok: boolean) => void }
let pending: Pending | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Promise-based confirmation, same API as web: `if (await confirm({...})) …` */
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
  return () => {
    listeners.delete(l)
  }
}

/** Mounted once by PoetProvider. */
export function ConfirmHost() {
  const current = useSyncExternalStore(subscribe, () => pending, () => null)
  const { tokens: t } = usePoet()
  const [busy, setBusy] = useState(false)
  const [typed, setTyped] = useState('')
  const settle = (ok: boolean) => {
    current?.resolve(ok)
    pending = null
    setTyped('')
    emit()
  }
  const go = async () => {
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
  return (
    <Modal
      open={!!current}
      onClose={() => !busy && settle(false)}
      dismissible={!busy}
      footer={
        <>
          <Button variant="outline" onPress={() => settle(false)} disabled={busy}>
            {current?.cancelLabel ?? 'Cancel'}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onPress={go} loading={busy} disabled={!!current?.typeToConfirm && typed !== current.typeToConfirm}>
            {current?.confirmLabel ?? (danger ? 'Delete' : 'Confirm')}
          </Button>
        </>
      }
    >
      {current && (
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <IconTile icon={danger ? 'warning' : 'info'} tone={danger ? 'danger' : 'primary'} size={40} />
          <View style={{ flex: 1 }}>
            {typeof current.title === 'string' ? <Text variant="heading">{current.title}</Text> : current.title}
            {current.message ? typeof current.message === 'string' ? <Text tone="muted" variant="caption" style={{ marginTop: 4 }}>{current.message}</Text> : current.message : null}
            {current.typeToConfirm && (
              <View style={{ marginTop: 14 }}>
                <Text variant="caption" tone="muted">
                  Type <Text variant="caption" weight="bold">{current.typeToConfirm}</Text> to confirm
                </Text>
                <TextInput
                  value={typed}
                  onChangeText={setTyped}
                  autoCapitalize="characters"
                  autoFocus
                  style={{ marginTop: 6, height: controlHeight(t), borderWidth: 1, borderColor: t.color.line, borderRadius: t.radius.ctl, paddingHorizontal: 12, color: t.color.fg, backgroundColor: t.color.surface }}
                />
              </View>
            )}
          </View>
        </View>
      )}
    </Modal>
  )
}

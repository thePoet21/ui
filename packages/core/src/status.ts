/** Status registry shared by web and native: status always shows icon + label, never colour alone. */

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'

export interface StatusDef {
  tone: Tone
  label?: string
  /** Icon name from the Kiln set (or one you registered). Defaults by tone. */
  icon?: string
}

const TONE_ICON: Record<Tone, string> = {
  success: 'success',
  warning: 'pending',
  danger: 'error',
  info: 'dot',
  primary: 'dot',
  neutral: 'dot',
}

const registry: Record<string, StatusDef> = {
  active: { tone: 'success' },
  approved: { tone: 'success' },
  paid: { tone: 'success' },
  completed: { tone: 'success' },
  verified: { tone: 'success' },
  live: { tone: 'success' },
  open: { tone: 'success' },
  pending: { tone: 'warning', label: 'Pending review' },
  review: { tone: 'warning', label: 'In review' },
  awaiting: { tone: 'warning', label: 'Awaiting approval' },
  overdue: { tone: 'danger', icon: 'warning' },
  draft: { tone: 'neutral' },
  closed: { tone: 'neutral' },
  archived: { tone: 'neutral' },
  inactive: { tone: 'neutral' },
  new: { tone: 'info' },
  submitted: { tone: 'info' },
  processing: { tone: 'info' },
  rejected: { tone: 'danger' },
  declined: { tone: 'danger' },
  failed: { tone: 'danger' },
  cancelled: { tone: 'danger' },
  suspended: { tone: 'danger' },
}

/** Add or override statuses for your system: `registerStatuses({ posted: { tone: 'success' } })`. */
export function registerStatuses(defs: Record<string, StatusDef>) {
  for (const [k, v] of Object.entries(defs)) registry[k.toLowerCase()] = v
}

export function statusMeta(status: string): { tone: Tone; label: string; icon: string } {
  const key = status.toLowerCase().replace(/[\s-]+/g, '_')
  const def = registry[key] ?? registry[status.toLowerCase()] ?? { tone: 'neutral' as Tone }
  const label = def.label ?? status.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
  return { tone: def.tone, label, icon: def.icon ?? TONE_ICON[def.tone] }
}

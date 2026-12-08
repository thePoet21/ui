import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { fmt } from '../lib/format'
import { statusMeta } from '@thepoet21/core'
import { Icon } from '../icons/Icon'
import type { Tone } from './Feedback'

const SOFT: Record<Tone, string> = {
  neutral: 'bg-subtle text-muted ring-line',
  primary: 'bg-primary/10 text-primary-ink ring-primary/20',
  success: 'bg-success/12 text-success-ink ring-success/20',
  warning: 'bg-warning/14 text-warning-ink ring-warning/25',
  danger: 'bg-danger/10 text-danger-ink ring-danger/20',
  info: 'bg-info/10 text-info-ink ring-info/20',
}
const SOLID: Record<Tone, string> = {
  neutral: 'bg-muted text-white ring-transparent',
  primary: 'bg-primary text-primary-fg ring-transparent',
  success: 'bg-success text-white ring-transparent',
  warning: 'bg-warning text-white ring-transparent',
  danger: 'bg-danger text-white ring-transparent',
  info: 'bg-info text-white ring-transparent',
}

export interface BadgeProps {
  tone?: Tone
  variant?: 'soft' | 'solid' | 'outline'
  icon?: ReactNode
  dot?: boolean
  children: ReactNode
  className?: string
  size?: 'sm' | 'md'
}

export function Badge({ tone = 'neutral', variant = 'soft', icon, dot, children, className, size = 'sm' }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full font-semibold ring-1 ring-inset [&_svg]:size-3',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        variant === 'solid' ? SOLID[tone] : variant === 'outline' ? 'bg-transparent text-fg ring-line' : SOFT[tone],
        className,
      )}
    >
      {dot && <span className={cn('size-1.5 rounded-full', variant === 'solid' ? 'bg-white' : 'bg-current')} />}
      {icon}
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Status registry lives in @thepoet21/core so web and native share it.      */

export { registerStatuses, statusMeta, type StatusDef } from '@thepoet21/core'

export function StatusBadge({ status, label, className, size }: { status: string; label?: string; className?: string; size?: 'sm' | 'md' }) {
  const m = statusMeta(status)
  return (
    <Badge tone={m.tone} icon={<Icon name={m.icon} />} className={className} size={size}>
      {label ?? m.label}
    </Badge>
  )
}

/* ------------------------------------------------------------------ */

const AV_SIZE = { xs: 'size-6 text-[10px]', sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-12 text-base', xl: 'size-16 text-lg' }
const AV_TINTS = ['bg-primary/15 text-primary-ink', 'bg-secondary/25 text-fg', 'bg-success/15 text-success-ink', 'bg-info/15 text-info-ink', 'bg-warning/20 text-warning-ink', 'bg-danger/12 text-danger-ink']

export interface AvatarProps {
  name: string
  src?: string
  size?: keyof typeof AV_SIZE
  status?: 'online' | 'away' | 'offline'
  className?: string
}

export function Avatar({ name, src, size = 'md', status, className }: AvatarProps) {
  const tint = AV_TINTS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AV_TINTS.length]
  return (
    <span className={cn('relative inline-grid shrink-0 place-items-center rounded-full font-semibold', AV_SIZE[size], !src && tint, className)}>
      {src ? <img src={src} alt={name} className="size-full rounded-full object-cover" /> : <span aria-hidden>{fmt.initials(name)}</span>}
      {!src && <span className="sr-only">{name}</span>}
      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 size-2.5 rounded-full ring-2 ring-surface',
            status === 'online' ? 'bg-success' : status === 'away' ? 'bg-warning' : 'bg-muted',
          )}
          aria-label={status}
        />
      )}
    </span>
  )
}

export function AvatarGroup({ names, max = 4, size = 'sm' }: { names: string[]; max?: number; size?: AvatarProps['size'] }) {
  const shown = names.slice(0, max)
  const rest = names.length - shown.length
  return (
    <div className="flex -space-x-2">
      {shown.map((n) => (
        <Avatar key={n} name={n} size={size} className="ring-2 ring-surface" />
      ))}
      {rest > 0 && <span className={cn('inline-grid place-items-center rounded-full bg-subtle font-semibold text-muted ring-2 ring-surface', AV_SIZE[size])}>+{rest}</span>}
    </div>
  )
}

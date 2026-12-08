import { useId, type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import { AlertTriangle, CheckCircle, InboxIcon, InfoIcon, XCircle, XIcon } from '../icons'
import { renderIcon, type IconLike } from './Button'

export function Spinner({ className, label = 'Loading' }: { className?: string; label?: string }) {
  return (
    <svg className={cn('size-4 animate-spin', className)} viewBox="0 0 24 24" fill="none" role="status" aria-label={label}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function Skeleton({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('animate-pulse rounded-ctl bg-subtle', className)} {...rest} />
}

/** A few lines of placeholder text. */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn('h-3.5', i === lines - 1 ? 'w-3/5' : 'w-full')} />
      ))}
    </div>
  )
}

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'

const ALERT: Record<Exclude<Tone, 'neutral' | 'primary'> | 'neutral' | 'primary', { cls: string; icon: ReactNode }> = {
  info: { cls: 'border-info/25 bg-info/8 text-info-ink', icon: <InfoIcon size={18} /> },
  success: { cls: 'border-success/25 bg-success/8 text-success-ink', icon: <CheckCircle size={18} /> },
  warning: { cls: 'border-warning/30 bg-warning/10 text-warning-ink', icon: <AlertTriangle size={18} /> },
  danger: { cls: 'border-danger/25 bg-danger/8 text-danger-ink', icon: <XCircle size={18} /> },
  neutral: { cls: 'border-line bg-subtle text-fg', icon: <InfoIcon size={18} /> },
  primary: { cls: 'border-primary/25 bg-primary/8 text-fg', icon: <InfoIcon size={18} className="text-primary-ink" /> },
}

export interface AlertProps {
  tone?: Tone
  title?: ReactNode
  children?: ReactNode
  icon?: IconLike | false
  action?: ReactNode
  onDismiss?: () => void
  className?: string
}

/** Inline banner for page-level notices (overdue report, offline, validation summary…). */
export function Alert({ tone = 'info', title, children, icon, action, onDismiss, className }: AlertProps) {
  const t = ALERT[tone]
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex items-start gap-3 rounded-card border p-4 text-sm', t.cls, className)}>
      {icon !== false && <span className="mt-px shrink-0">{icon ? renderIcon(icon, 'size-[18px]') : t.icon}</span>}
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-1', 'opacity-90')}>{children}</div>}
        {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="poet-focus -m-1 grid size-7 shrink-0 place-items-center rounded-md opacity-70 hover:bg-black/5 hover:opacity-100">
          <XIcon size={14} />
        </button>
      )}
    </div>
  )
}

export interface EmptyStateProps {
  icon?: IconLike
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
  compact?: boolean
}

export function EmptyState({ icon, title, description, action, className, compact }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'py-8' : 'py-14', className)}>
      <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary-ink">
        {icon ? renderIcon(icon, 'size-6') : <InboxIcon size={24} />}
      </span>
      <p className="mt-3 font-display text-base font-semibold text-fg">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-4 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}

const BAR: Record<Tone, string> = {
  neutral: 'bg-muted',
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
}

export interface ProgressProps {
  value: number
  max?: number
  tone?: Tone
  /** Auto-tone by thresholds: >= good → success, >= warn → warning, else danger. */
  thresholds?: { good: number; warn: number }
  label?: ReactNode
  showValue?: boolean
  size?: 'sm' | 'md'
  className?: string
  /** Name for screen readers when there is no visible `label`. */
  'aria-label'?: string
}

export function Progress({ value, max = 100, tone = 'primary', thresholds, label, showValue, size = 'md', className, 'aria-label': ariaLabel }: ProgressProps) {
  const labelId = useId()
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const t: Tone = thresholds ? (pct >= thresholds.good ? 'success' : pct >= thresholds.warn ? 'warning' : 'danger') : tone
  return (
    <div className={className}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          <span id={labelId} className="font-medium text-fg">{label}</span>
          {showValue && <span className="tabular-nums text-muted">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-labelledby={label && !ariaLabel ? labelId : undefined}
        aria-label={ariaLabel ?? (label ? undefined : 'Progress')}
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn('w-full overflow-hidden rounded-full bg-subtle', size === 'sm' ? 'h-1.5' : 'h-2.5')}
      >
        <div className={cn('h-full rounded-full transition-[width] duration-500', BAR[t])} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function Divider({ label, className }: { label?: ReactNode; className?: string }) {
  if (!label) return <hr className={cn('border-line', className)} />
  return (
    <div className={cn('flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted', className)}>
      <span className="h-px flex-1 bg-line" />
      {label}
      <span className="h-px flex-1 bg-line" />
    </div>
  )
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded border border-line bg-subtle px-1 font-sans text-[11px] font-medium text-muted', className)}>{children}</kbd>
}

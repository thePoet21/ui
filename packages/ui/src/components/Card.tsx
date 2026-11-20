import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../lib/cn'
import { renderIcon, type IconLike } from './Button'
import { InfoTip } from './Tooltip'

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-card border border-line bg-surface shadow-xs', className)} {...rest} />
}

export interface SectionProps {
  title?: ReactNode
  description?: ReactNode
  icon?: IconLike
  /** Help text behind an ⓘ next to the title. */
  info?: ReactNode
  /** Right side of the title strip (buttons, filters, a "View all" link). */
  action?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  className?: string
  bodyClassName?: string
  /** Remove body padding (for full-bleed tables/lists). */
  flush?: boolean
  /** Title strip style: tinted (default) or plain. */
  header?: 'tinted' | 'plain'
}

/** Card with a title strip: the main grouping block on dashboard and detail pages. */
export function Section({ title, description, icon, info, action, footer, children, className, bodyClassName, flush, header = 'tinted' }: SectionProps) {
  return (
    <section className={cn('overflow-hidden rounded-card border border-line bg-surface shadow-xs', className)}>
      {(title || action) && (
        <div className={cn('flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5', header === 'tinted' && 'bg-subtle/60')}>
          <div className="flex min-w-0 items-center gap-2.5">
            {icon && <span className="grid size-8 shrink-0 place-items-center rounded-ctl bg-primary/10 text-primary-ink">{renderIcon(icon, 'size-4')}</span>}
            <div className="min-w-0">
              <h2 className="flex items-center gap-1 font-display text-[15px] font-semibold text-fg">
                {title}
                {info && <InfoTip>{info}</InfoTip>}
              </h2>
              {description && <p className="text-xs text-muted">{description}</p>}
            </div>
          </div>
          {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
        </div>
      )}
      <div className={cn(!flush && 'p-5', bodyClassName)}>{children}</div>
      {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-subtle/40 px-5 py-3">{footer}</div>}
    </section>
  )
}

export interface DescriptionItem {
  label: ReactNode
  value: ReactNode
  /** Span both columns. */
  full?: boolean
}

/** Label/value pairs for detail pages. */
export function DescriptionList({ items, columns = 2, className }: { items: DescriptionItem[]; columns?: 1 | 2 | 3; className?: string }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-4', columns === 1 ? 'grid-cols-1' : columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3', className)}>
      {items.map((it, i) => (
        <div key={i} className={cn(it.full && 'sm:col-span-full')}>
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{it.label}</dt>
          <dd className="mt-1 text-sm text-fg">{it.value ?? <span className="text-muted">—</span>}</dd>
        </div>
      ))}
    </dl>
  )
}

export interface TimelineItem {
  id?: string | number
  title: ReactNode
  description?: ReactNode
  time?: ReactNode
  icon?: IconLike
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral'
}

const DOT = {
  primary: 'bg-primary/12 text-primary-ink',
  success: 'bg-success/12 text-success-ink',
  warning: 'bg-warning/15 text-warning-ink',
  danger: 'bg-danger/12 text-danger-ink',
  neutral: 'bg-subtle text-muted',
}

/** Activity feed / approval trail. */
export function Timeline({ items, className }: { items: TimelineItem[]; className?: string }) {
  return (
    <ol className={cn('relative', className)}>
      {items.map((it, i) => (
        <li key={it.id ?? i} className="relative flex gap-3 pb-5 last:pb-0">
          {i < items.length - 1 && <span className="absolute left-4 top-9 bottom-1 w-px bg-line" aria-hidden />}
          <span className={cn('relative grid size-8 shrink-0 place-items-center rounded-full', DOT[it.tone ?? 'primary'])}>
            {it.icon ? renderIcon(it.icon, 'size-4') : <span className="size-2 rounded-full bg-current" />}
          </span>
          <div className="min-w-0 flex-1 pt-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-sm font-medium text-fg">{it.title}</p>
              {it.time && <time className="text-xs text-muted">{it.time}</time>}
            </div>
            {it.description && <p className="mt-0.5 text-sm text-muted">{it.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

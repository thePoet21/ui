import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { ArrowLeft, CheckCircle } from '../../icons'
import { KLink } from '../../theme/KilnProvider'
import { statusMeta } from '../Badge'
import { Icon } from '../../icons/Icon'
import { OnBrandContext, renderIcon, type IconLike } from '../Button'
import { Breadcrumbs, type Crumb } from '../Navigation'
import { InfoTip } from '../Tooltip'

export interface PageHeaderProps {
  title: ReactNode
  subtitle?: ReactNode
  icon?: IconLike
  /** Help text behind an ⓘ beside the title. */
  info?: ReactNode
  /** Canonical status chip next to the title (uses the status registry). */
  status?: string
  breadcrumbs?: Crumb[]
  back?: { href: string; label?: string }
  /** Right-side actions. Buttons here switch to their on-brand look automatically. */
  actions?: ReactNode
  children?: ReactNode
  /** banner = branded gradient (default); plain = title on the page background. */
  variant?: 'banner' | 'plain'
  className?: string
}

/** The one page header used at the top of every page. */
export function PageHeader({ title, subtitle, icon, info, status, breadcrumbs, back, actions, children, variant = 'banner', className }: PageHeaderProps) {
  const right = actions ?? children
  const meta = status ? statusMeta(status) : null
  const banner = variant === 'banner'
  return (
    <div className={cn('mb-6', className)}>
      {(breadcrumbs || back) && (
        <div className="mb-3 flex flex-wrap items-center gap-3" data-kiln-print="hide">
          {back && (
            <KLink href={back.href} className="kiln-focus inline-flex items-center gap-1.5 rounded text-sm font-medium text-muted hover:text-fg">
              <ArrowLeft size={14} />
              {back.label ?? 'Back'}
            </KLink>
          )}
          {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        </div>
      )}
      <div
        className={cn(
          'relative overflow-hidden',
          banner && 'rounded-card px-5 py-5 text-white shadow-lg shadow-primary/10 lg:px-7 lg:py-6',
        )}
        style={banner ? { background: 'linear-gradient(115deg, var(--kiln-header-from), var(--kiln-header-to))' } : undefined}
      >
        {banner && (
          <svg className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 opacity-[0.08]" viewBox="0 0 200 200" aria-hidden>
            <circle cx="100" cy="100" r="98" fill="none" stroke="white" strokeWidth="2" />
            <circle cx="100" cy="100" r="64" fill="none" stroke="white" strokeWidth="2" />
            <circle cx="100" cy="100" r="30" fill="white" />
          </svg>
        )}
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            {icon && (
              <span className={cn('grid size-12 shrink-0 place-items-center rounded-ctl', banner ? 'bg-white/18 ring-1 ring-white/20' : 'bg-primary/10 text-primary-ink')}>
                {renderIcon(icon, 'size-6')}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className={cn('font-display text-2xl font-semibold leading-tight tracking-tight lg:text-[28px]', !banner && 'text-fg')}>{title}</h1>
                {info && <InfoTip>{info}</InfoTip>}
                {meta && (
                  <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold [&_svg]:size-3', banner ? 'bg-white/20 text-white' : 'bg-subtle text-fg')}>
                    <Icon name={meta.icon} />
                    {meta.label}
                  </span>
                )}
              </div>
              {subtitle && <p className={cn('mt-1 text-sm', banner ? 'text-white/80' : 'text-muted')}>{subtitle}</p>}
            </div>
          </div>
          {right && (
            <OnBrandContext.Provider value={banner}>
              <div className="flex flex-wrap items-center gap-2" data-kiln-print="hide">
                {right}
              </div>
            </OnBrandContext.Provider>
          )}
        </div>
      </div>
    </div>
  )
}

/** Vertical rhythm for page content. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('space-y-6 animate-kiln-slide-up', className)}>{children}</div>
}

/** Row of filters above a table or chart grid. */
export function FilterBar({ children, actions, className }: { children: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-end gap-3 rounded-card border border-line bg-surface p-3 shadow-xs', className)}>
      {children}
      {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export interface AuthLayoutProps {
  brand: { name: string; logo?: ReactNode; tagline?: ReactNode }
  /** Left panel headline + bullet points. */
  headline?: ReactNode
  highlights?: ReactNode[]
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/** Split-screen sign-in / sign-up / reset layout. */
export function AuthLayout({ brand, headline, highlights, title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col" style={{ background: 'linear-gradient(140deg, var(--kiln-header-from), var(--kiln-header-to))' }}>
        <svg className="pointer-events-none absolute -bottom-32 -right-32 size-[520px] opacity-10" viewBox="0 0 200 200" aria-hidden>
          <circle cx="100" cy="100" r="98" fill="none" stroke="white" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="70" fill="none" stroke="white" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="42" fill="none" stroke="white" strokeWidth="1.5" />
        </svg>
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-ctl bg-white/15 text-lg font-bold ring-1 ring-white/25">{brand.logo ?? brand.name.charAt(0)}</span>
          <span className="font-display text-xl font-semibold">{brand.name}</span>
        </div>
        <div className="relative my-auto max-w-md">
          {headline && <h2 className="font-display text-4xl font-semibold leading-tight tracking-tight">{headline}</h2>}
          {brand.tagline && <p className="mt-4 text-white/80">{brand.tagline}</p>}
          {highlights && (
            <ul className="mt-8 space-y-3">
              {highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-3 text-white/90">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white/20">
                    <CheckCircle size={14} />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="relative text-xs text-white/60">© {new Date().getFullYear()} {brand.name}</p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid size-10 place-items-center rounded-ctl bg-primary font-bold text-primary-fg">{brand.logo ?? brand.name.charAt(0)}</span>
            <span className="font-display text-lg font-semibold">{brand.name}</span>
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-fg">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  )
}

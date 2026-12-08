import { useState, type FormEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { KLink } from '../../theme/PoetProvider'
import { Icon } from '../../icons/Icon'
import { Avatar } from '../Badge'
import { Button, OnBrandContext, renderIcon, type IconLike } from '../Button'
import { Field } from '../form/Field'
import { Input, Textarea } from '../form/Inputs'
import { Tabs } from '../Navigation'
import { Modal } from '../overlay/Modal'
import { toast } from '../overlay/Toast'
import { useSiteTone, useToneText } from './Section'

const COLS = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }
type Cols = keyof typeof COLS

/* ------------------------------------------------------------------ */

export function LogoCloud({ logos, title, variant = 'row', className }: { logos: { name: string; logo?: ReactNode; href?: string }[]; title?: ReactNode; variant?: 'row' | 'grid' | 'marquee'; className?: string }) {
  const t = useToneText()
  const item = (l: (typeof logos)[number], i: number) => {
    const inner = l.logo ?? <span className="font-display text-lg font-bold tracking-tight">{l.name}</span>
    const cls = cn('flex h-12 items-center justify-center px-4 opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0', t.heading)
    return l.href ? <a key={i} href={l.href} className={cls} aria-label={l.name}>{inner}</a> : <div key={i} className={cls} aria-label={l.name}>{inner}</div>
  }
  return (
    <div className={className}>
      {title && <p className={cn('mb-6 text-center text-sm font-medium', t.subtle)}>{title}</p>}
      {variant === 'marquee' ? (
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <div className="flex w-max animate-[poet-marquee_30s_linear_infinite] gap-8 hover:[animation-play-state:paused]">{[...logos, ...logos].map(item)}</div>
          <style>{'@keyframes poet-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}'}</style>
        </div>
      ) : (
        <div className={cn(variant === 'grid' ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6' : 'flex flex-wrap items-center justify-center gap-x-10 gap-y-4')}>{logos.map(item)}</div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */

export interface Feature {
  icon?: IconLike
  title: ReactNode
  description?: ReactNode
  href?: string
  linkLabel?: string
}

/** Feature/service grid: cards, plain, icon-left, or bordered. */
export function FeatureGrid({ features, columns = 3, variant = 'cards', align = 'left', className }: { features: Feature[]; columns?: Cols; variant?: 'cards' | 'plain' | 'icon-left' | 'bordered'; align?: 'left' | 'center'; className?: string }) {
  const t = useToneText()
  const { dark } = useSiteTone()
  return (
    <div className={cn('grid gap-6', COLS[columns], variant === 'bordered' && 'gap-0 overflow-hidden rounded-card border', variant === 'bordered' && t.line, className)}>
      {features.map((f, i) => (
        <div
          key={i}
          className={cn(
            'group relative',
            variant === 'cards' && ['rounded-card border p-6 transition hover:-translate-y-0.5 hover:shadow-lg', t.card],
            variant === 'bordered' && ['border-b p-6 sm:border-r', t.line],
            variant === 'icon-left' && 'flex gap-4',
            align === 'center' && variant !== 'icon-left' && 'text-center',
          )}
        >
          {f.icon && (
            <span className={cn('grid size-12 shrink-0 place-items-center rounded-box', dark ? 'bg-white/12 text-white' : 'bg-primary/10 text-primary-ink', variant !== 'icon-left' && 'mb-5', align === 'center' && variant !== 'icon-left' && 'mx-auto')}>
              {renderIcon(f.icon, 'size-6')}
            </span>
          )}
          <div>
            <h3 className={cn('font-display text-lg font-semibold', t.heading)}>{f.title}</h3>
            {f.description && <p className={cn('mt-2 text-sm leading-relaxed', t.body)}>{f.description}</p>}
            {f.href && (
              <KLink href={f.href} className={cn('mt-4 inline-flex items-center gap-1 text-sm font-semibold', t.accent)}>
                {f.linkLabel ?? 'Learn more'}
                <Icon name="arrow-right" size={14} className="transition-transform group-hover:translate-x-0.5" />
              </KLink>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

/** Alternating rows of media + text (about, services, product tours). */
export function FeatureRows({ items, alternate = true, className }: { items: { eyebrow?: ReactNode; title: ReactNode; description?: ReactNode; bullets?: ReactNode[]; media: ReactNode; actions?: ReactNode }[]; alternate?: boolean; className?: string }) {
  const t = useToneText()
  const { dark } = useSiteTone()
  return (
    <div className={cn('space-y-20 sm:space-y-28', className)}>
      {items.map((it, i) => (
        <div key={i} className={cn('grid items-center gap-10 lg:grid-cols-2 lg:gap-16', alternate && i % 2 === 1 && 'lg:[&>*:first-child]:order-2')}>
          <div>
            {it.eyebrow && <p className={cn('mb-3 text-sm font-semibold uppercase tracking-[0.12em]', t.accent)}>{it.eyebrow}</p>}
            <h3 className={cn('font-display text-2xl font-semibold tracking-tight sm:text-3xl', t.heading)}>{it.title}</h3>
            {it.description && <p className={cn('mt-4 text-base leading-relaxed sm:text-lg', t.body)}>{it.description}</p>}
            {it.bullets && (
              <ul className="mt-6 space-y-3">
                {it.bullets.map((b, j) => (
                  <li key={j} className={cn('flex gap-3 text-sm sm:text-base', t.body)}>
                    <span className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full', dark ? 'bg-white/15 text-white' : 'bg-primary/12 text-primary-ink')}>
                      <Icon name="check" size={12} strokeWidth={3} />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            )}
            {it.actions && <div className="mt-8 flex flex-wrap gap-3">{it.actions}</div>}
          </div>
          <div>{it.media}</div>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */

export function StatsBand({ stats, variant = 'plain', className }: { stats: { value: ReactNode; label: ReactNode; description?: ReactNode }[]; variant?: 'plain' | 'cards' | 'divided'; className?: string }) {
  const t = useToneText()
  return (
    <dl className={cn('grid gap-6 text-center', stats.length >= 4 ? 'grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3', variant === 'divided' && ['gap-0 divide-y sm:divide-x sm:divide-y-0', t.line], className)}>
      {stats.map((s, i) => (
        <div key={i} className={cn(variant === 'cards' && ['rounded-card border p-6', t.card], variant === 'divided' && ['p-6', t.line])}>
          <dt className="sr-only">{s.label}</dt>
          <dd className={cn('font-display text-4xl font-semibold tracking-tight sm:text-5xl', t.heading)}>{s.value}</dd>
          <dd className={cn('mt-2 text-sm font-medium', t.body)}>{s.label}</dd>
          {s.description && <dd className={cn('mt-1 text-xs', t.subtle)}>{s.description}</dd>}
        </div>
      ))}
    </dl>
  )
}

/** Numbered process: how it works, onboarding, timeline of services. */
export function StepsSection({ steps, variant = 'horizontal', className }: { steps: { title: ReactNode; description?: ReactNode; icon?: IconLike }[]; variant?: 'horizontal' | 'vertical'; className?: string }) {
  const t = useToneText()
  const { dark } = useSiteTone()
  const badge = (i: number, icon?: IconLike) => (
    <span className={cn('relative z-10 grid size-12 shrink-0 place-items-center rounded-full font-display text-lg font-semibold', dark ? 'bg-white text-primary-strong' : 'bg-primary text-primary-fg')}>
      {icon ? renderIcon(icon, 'size-5') : i + 1}
    </span>
  )
  if (variant === 'vertical')
    return (
      <ol className={cn('relative mx-auto max-w-2xl space-y-10', className)}>
        {steps.map((s, i) => (
          <li key={i} className="relative flex gap-5">
            {i < steps.length - 1 && <span className={cn('absolute left-6 top-12 h-[calc(100%-8px)] w-px', dark ? 'bg-white/20' : 'bg-line')} aria-hidden />}
            {badge(i, s.icon)}
            <div className="pt-2">
              <h3 className={cn('font-display text-lg font-semibold', t.heading)}>{s.title}</h3>
              {s.description && <p className={cn('mt-1.5 text-sm leading-relaxed', t.body)}>{s.description}</p>}
            </div>
          </li>
        ))}
      </ol>
    )
  return (
    <ol className={cn('relative grid gap-10', COLS[Math.min(4, steps.length) as Cols], className)}>
      {steps.map((s, i) => (
        <li key={i} className="relative">
          {i < steps.length - 1 && <span className={cn('absolute left-12 right-0 top-6 hidden h-px lg:block', dark ? 'bg-white/20' : 'bg-line')} aria-hidden />}
          {badge(i, s.icon)}
          <h3 className={cn('mt-5 font-display text-lg font-semibold', t.heading)}>{s.title}</h3>
          {s.description && <p className={cn('mt-2 text-sm leading-relaxed', t.body)}>{s.description}</p>}
        </li>
      ))}
    </ol>
  )
}

/* ------------------------------------------------------------------ */

export interface Testimonial {
  quote: ReactNode
  name: string
  role?: string
  avatar?: string
  rating?: number
}

function Stars({ n }: { n: number }) {
  return (
    <div className="flex gap-0.5 text-[#f5b301]" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill={i < n ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />
        </svg>
      ))}
    </div>
  )
}

/** Testimonials as a grid, a single large quote, or a swipeable row. */
export function Testimonials({ items, variant = 'grid', columns = 3, className }: { items: Testimonial[]; variant?: 'grid' | 'single' | 'scroll'; columns?: Cols; className?: string }) {
  const t = useToneText()
  const [i, setI] = useState(0)
  const card = (it: Testimonial, k: number, big = false) => (
    <figure key={k} className={cn('flex h-full flex-col rounded-card border p-6', t.card, big && 'p-8 text-center sm:p-12')}>
      {it.rating != null && <div className={cn('mb-4', big && 'flex justify-center')}><Stars n={it.rating} /></div>}
      <blockquote className={cn('flex-1 leading-relaxed', big ? 'font-display text-xl sm:text-2xl' : 'text-sm sm:text-base', t.heading)}>“{it.quote}”</blockquote>
      <figcaption className={cn('mt-6 flex items-center gap-3', big && 'justify-center')}>
        <Avatar name={it.name} src={it.avatar} size={big ? 'lg' : 'md'} />
        <span className="text-left">
          <span className={cn('block text-sm font-semibold', t.heading)}>{it.name}</span>
          {it.role && <span className={cn('block text-xs', t.subtle)}>{it.role}</span>}
        </span>
      </figcaption>
    </figure>
  )
  if (variant === 'single')
    return (
      <div className={cn('mx-auto max-w-3xl', className)}>
        {card(items[i], i, true)}
        {items.length > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button variant="outline" size="sm" icon="arrow-left" aria-label="Previous" onClick={() => setI((i - 1 + items.length) % items.length)} />
            <div className="flex gap-1.5">
              {items.map((_, k) => (
                <button key={k} type="button" aria-label={`Testimonial ${k + 1}`} onClick={() => setI(k)} className={cn('h-2 rounded-full transition-all', k === i ? 'w-6 bg-primary' : 'w-2 bg-line')} />
              ))}
            </div>
            <Button variant="outline" size="sm" icon="arrow-right" aria-label="Next" onClick={() => setI((i + 1) % items.length)} />
          </div>
        )}
      </div>
    )
  if (variant === 'scroll')
    return (
      <div className={cn('no-scrollbar -mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2', className)}>
        {items.map((it, k) => (
          <div key={k} className="w-[85%] shrink-0 snap-start sm:w-[45%] lg:w-[32%]">{card(it, k)}</div>
        ))}
      </div>
    )
  return <div className={cn('grid gap-6', COLS[columns], className)}>{items.map((it, k) => card(it, k))}</div>
}

/* ------------------------------------------------------------------ */

export interface PricingPlan {
  name: string
  description?: string
  /** Number (formatted with `currency`) or text like "Custom". */
  price: { monthly: number | string; yearly?: number | string }
  features: (string | { label: string; included?: boolean })[]
  cta?: { label: string; href?: string; onClick?: () => void }
  highlighted?: boolean
  badge?: string
}

/** Pricing cards with a monthly/yearly switch. */
export function PricingTable({ plans, currency = 'USD', locale = 'en-GB', yearlyNote = 'Save 2 months', perMonth = '/month', perYear = '/year', className }: { plans: PricingPlan[]; currency?: string; locale?: string; yearlyNote?: string; perMonth?: string; perYear?: string; className?: string }) {
  const t = useToneText()
  const { dark } = useSiteTone()
  const hasYearly = plans.some((p) => p.price.yearly != null)
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly')
  const fmt = (v: number | string) => (typeof v === 'number' ? new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(v) : v)
  return (
    <div className={className}>
      {hasYearly && (
        <div className="mb-10 flex items-center justify-center gap-3">
          <Tabs variant="segmented" value={period} onChange={setPeriod} items={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} />
          {yearlyNote && <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', dark ? 'bg-white/15 text-white' : 'bg-success/12 text-success-ink')}>{yearlyNote}</span>}
        </div>
      )}
      <div className={cn('grid items-stretch gap-6', plans.length >= 3 ? 'lg:grid-cols-3' : 'sm:grid-cols-2', plans.length >= 4 && 'lg:grid-cols-4')}>
        {plans.map((p) => {
          const v = period === 'yearly' && p.price.yearly != null ? p.price.yearly : p.price.monthly
          return (
            <div key={p.name} className={cn('relative flex flex-col rounded-card border p-7', p.highlighted ? 'border-primary bg-surface text-fg shadow-xl shadow-primary/15 ring-1 ring-primary' : t.card)}>
              {p.badge && <span className="absolute -top-3 left-7 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-fg">{p.badge}</span>}
              <h3 className={cn('font-display text-lg font-semibold', p.highlighted ? 'text-fg' : t.heading)}>{p.name}</h3>
              {p.description && <p className={cn('mt-1 text-sm', p.highlighted ? 'text-muted' : t.body)}>{p.description}</p>}
              <p className="mt-6 flex flex-wrap items-baseline gap-x-1">
                <span className={cn('font-display text-3xl font-semibold tracking-tight xl:text-4xl', p.highlighted ? 'text-fg' : t.heading)}>{fmt(v)}</span>
                {typeof v === 'number' && <span className={cn('text-sm', p.highlighted ? 'text-muted' : t.subtle)}>{period === 'yearly' && p.price.yearly != null ? perYear : perMonth}</span>}
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {p.features.map((f, i) => {
                  const label = typeof f === 'string' ? f : f.label
                  const inc = typeof f === 'string' ? true : f.included !== false
                  return (
                    <li key={i} className={cn('flex gap-2.5 text-sm', !inc && 'opacity-50', p.highlighted ? 'text-fg' : t.body)}>
                      <Icon name={inc ? 'check' : 'minus'} size={16} className={cn('mt-0.5 shrink-0', inc && (p.highlighted || !dark ? 'text-primary-ink' : 'text-white'))} />
                      {label}
                    </li>
                  )
                })}
              </ul>
              {p.cta && (
                <Button className="mt-8" block variant={p.highlighted ? 'primary' : 'outline'} href={p.cta.href} onClick={p.cta.onClick}>
                  {p.cta.label}
                </Button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */

/** Accordion FAQ; optionally in two columns. */
export function FAQ({ items, columns = 1, defaultOpen, className }: { items: { question: ReactNode; answer: ReactNode }[]; columns?: 1 | 2; defaultOpen?: number; className?: string }) {
  const t = useToneText()
  const [open, setOpen] = useState<number | null>(defaultOpen ?? null)
  return (
    <div className={cn(columns === 2 ? 'grid gap-x-10 lg:grid-cols-2' : 'mx-auto max-w-3xl', className)}>
      {items.map((it, i) => {
        const on = open === i
        const id = `faq-${i}`
        return (
          <div key={i} className={cn('border-b', t.line)}>
            <h3>
              <button type="button" aria-expanded={on} aria-controls={id} onClick={() => setOpen(on ? null : i)} className={cn('poet-focus flex w-full items-center justify-between gap-4 py-5 text-left font-display text-base font-semibold', t.heading)}>
                {it.question}
                <span className={cn('grid size-7 shrink-0 place-items-center rounded-full border transition', t.line, on && 'rotate-45')}>
                  <Icon name="plus" size={14} />
                </span>
              </button>
            </h3>
            <div id={id} role="region" hidden={!on} className={cn('pb-5 pr-10 text-sm leading-relaxed', t.body)}>
              {it.answer}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */

/** Call-to-action band: boxed card or full width, any tone (wrap in SiteSection). */
export function CtaBand({ title, description, actions, variant = 'boxed', align = 'center', className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; variant?: 'boxed' | 'inline'; align?: 'left' | 'center'; className?: string }) {
  const t = useToneText()
  const { dark } = useSiteTone()
  const inner = (
    <div className={cn(align === 'center' ? 'mx-auto max-w-2xl text-center' : 'flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between')}>
      <div>
        <h2 className={cn('font-display text-3xl font-semibold tracking-tight sm:text-4xl', variant === 'boxed' && !dark ? 'text-white' : t.heading)}>{title}</h2>
        {description && <p className={cn('mt-4 text-lg', variant === 'boxed' && !dark ? 'text-white/80' : t.body)}>{description}</p>}
      </div>
      {actions && <div className={cn('flex flex-wrap gap-3', align === 'center' ? 'mt-8 justify-center' : 'shrink-0')}>{actions}</div>}
    </div>
  )
  if (variant === 'inline') return <div className={className}>{inner}</div>
  return (
    <div className={cn('relative overflow-hidden rounded-card px-6 py-14 sm:px-14 sm:py-16', className)} style={dark ? { background: 'rgba(255,255,255,0.06)' } : { background: 'linear-gradient(135deg, var(--poet-header-from), var(--poet-header-to))' }}>
      <svg aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 text-white opacity-10" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="98" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <OnBrandWrap>{inner}</OnBrandWrap>
    </div>
  )
}
function OnBrandWrap({ children }: { children: ReactNode }) {
  return <OnBrandContext.Provider value={true}>{children}</OnBrandContext.Provider>
}

/** Email capture: inline row or stacked. Calls onSubscribe(email). */
export function Newsletter({ onSubscribe, placeholder = 'you@example.com', buttonLabel = 'Subscribe', note, layout = 'inline', className }: { onSubscribe?: (email: string) => Promise<unknown> | unknown; placeholder?: string; buttonLabel?: string; note?: ReactNode; layout?: 'inline' | 'stacked'; className?: string }) {
  const t = useToneText()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr('Enter a valid email address')
    setErr(null)
    setBusy(true)
    try {
      await onSubscribe?.(email)
      toast.success({ title: 'Subscribed', description: `We'll write to ${email}.` })
      setEmail('')
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} noValidate className={className}>
      <div className={cn('flex gap-2', layout === 'stacked' ? 'flex-col' : 'flex-col sm:flex-row')}>
        <label className="sr-only" htmlFor="poet-newsletter">Email address</label>
        <Input id="poet-newsletter" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={placeholder} invalid={!!err} className="sm:min-w-64" autoComplete="email" />
        <Button type="submit" loading={busy} variant="primary" className="shrink-0">{buttonLabel}</Button>
      </div>
      {err ? <p className="mt-2 text-xs font-medium text-danger-ink" role="alert">{err}</p> : note ? <p className={cn('mt-2 text-xs', t.subtle)}>{note}</p> : null}
    </form>
  )
}

/* ------------------------------------------------------------------ */

export function TeamGrid({ members, columns = 4, variant = 'cards', className }: { members: { name: string; role?: string; photo?: string; bio?: ReactNode; socials?: { icon: string; href: string; label: string }[] }[]; columns?: Cols; variant?: 'cards' | 'plain'; className?: string }) {
  const t = useToneText()
  return (
    <div className={cn('grid gap-6', COLS[columns], className)}>
      {members.map((m) => (
        <div key={m.name} className={cn('text-center', variant === 'cards' && ['rounded-card border p-6', t.card])}>
          <div className="mx-auto mb-4 w-fit">
            {m.photo ? <img src={m.photo} alt={m.name} className="size-24 rounded-full object-cover" /> : <Avatar name={m.name} size="xl" className="!size-24 text-2xl" />}
          </div>
          <h3 className={cn('font-display font-semibold', t.heading)}>{m.name}</h3>
          {m.role && <p className={cn('text-sm', t.accent)}>{m.role}</p>}
          {m.bio && <p className={cn('mt-3 text-sm leading-relaxed', t.body)}>{m.bio}</p>}
          {m.socials && (
            <div className="mt-4 flex justify-center gap-2">
              {m.socials.map((s) => (
                <a key={s.href} href={s.href} aria-label={s.label} className={cn('poet-focus grid size-8 place-items-center rounded-full transition hover:bg-primary/10', t.subtle)}>
                  <Icon name={s.icon} size={16} />
                </a>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export interface ContentCard {
  title: ReactNode
  excerpt?: ReactNode
  href?: string
  image?: string
  media?: ReactNode
  tag?: string
  date?: string
  author?: string
  meta?: ReactNode
}

/** Blog posts, news, projects, case studies, events, products. */
export function ContentCards({ items, columns = 3, variant = 'cards', className }: { items: ContentCard[]; columns?: Cols; variant?: 'cards' | 'plain' | 'horizontal'; className?: string }) {
  const t = useToneText()
  return (
    <div className={cn('grid gap-6', variant === 'horizontal' ? 'lg:grid-cols-2' : COLS[columns], className)}>
      {items.map((it, i) => {
        const body = (
          <article className={cn('group flex h-full overflow-hidden', variant === 'horizontal' ? 'flex-col sm:flex-row' : 'flex-col', variant !== 'plain' && ['rounded-card border transition hover:-translate-y-0.5 hover:shadow-lg', t.card])}>
            <div className={cn('overflow-hidden', variant === 'horizontal' ? 'sm:w-2/5' : '', variant === 'plain' && 'rounded-card')}>
              {it.image ? <img src={it.image} alt="" loading="lazy" className="aspect-[16/10] h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : (it.media ?? <div className="aspect-[16/10] w-full bg-gradient-to-br from-primary/20 to-primary/5" />)}
            </div>
            <div className={cn('flex flex-1 flex-col', variant === 'plain' ? 'pt-4' : 'p-5')}>
              {(it.tag || it.date) && (
                <div className={cn('mb-2 flex items-center gap-2 text-xs', t.subtle)}>
                  {it.tag && <span className={cn('font-semibold uppercase tracking-wider', t.accent)}>{it.tag}</span>}
                  {it.tag && it.date && <span>·</span>}
                  {it.date && <time>{it.date}</time>}
                </div>
              )}
              <h3 className={cn('font-display text-lg font-semibold leading-snug group-hover:underline group-hover:underline-offset-4', t.heading)}>{it.title}</h3>
              {it.excerpt && <p className={cn('mt-2 line-clamp-3 text-sm leading-relaxed', t.body)}>{it.excerpt}</p>}
              {(it.author || it.meta) && <div className={cn('mt-auto pt-4 text-xs', t.subtle)}>{it.meta ?? it.author}</div>}
            </div>
          </article>
        )
        return it.href ? <KLink key={i} href={it.href} className="poet-focus block rounded-card">{body}</KLink> : <div key={i}>{body}</div>
      })}
    </div>
  )
}

/** Image grid with a click-to-enlarge viewer. */
export function Gallery({ images, columns = 3, className }: { images: { src: string; alt: string; caption?: string }[]; columns?: Cols; className?: string }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <>
      <div className={cn('grid gap-4', columns === 4 ? 'grid-cols-2 lg:grid-cols-4' : columns === 2 ? 'sm:grid-cols-2' : 'grid-cols-2 lg:grid-cols-3', className)}>
        {images.map((im, i) => (
          <button key={im.src} type="button" onClick={() => setOpen(i)} className="poet-focus group overflow-hidden rounded-card" aria-label={`Open ${im.alt}`}>
            <img src={im.src} alt={im.alt} loading="lazy" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
          </button>
        ))}
      </div>
      <Modal open={open != null} onClose={() => setOpen(null)} size="xl" title={open != null ? images[open].caption ?? images[open].alt : ''}>
        {open != null && (
          <div className="space-y-4">
            <img src={images[open].src} alt={images[open].alt} className="max-h-[70vh] w-full rounded-ctl object-contain" />
            <div className="flex justify-between">
              <Button variant="outline" icon="arrow-left" onClick={() => setOpen((open - 1 + images.length) % images.length)}>Previous</Button>
              <Button variant="outline" iconRight="arrow-right" onClick={() => setOpen((open + 1) % images.length)}>Next</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

/* ------------------------------------------------------------------ */

export interface ContactDetail {
  icon: IconLike
  label: string
  value: ReactNode
  href?: string
}

/** Contact details + message form (or any custom form/map via `aside`). */
export function ContactSection({ details = [], onSubmit, aside, submitLabel = 'Send message', className }: { details?: ContactDetail[]; onSubmit?: (v: { name: string; email: string; phone: string; message: string }) => Promise<unknown> | unknown; aside?: ReactNode; submitLabel?: string; className?: string }) {
  const t = useToneText()
  const { dark } = useSiteTone()
  const [v, setV] = useState({ name: '', email: '', phone: '', message: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!v.name.trim()) errs.name = 'Enter your name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errs.email = 'Enter a valid email address'
    if (v.message.trim().length < 10) errs.message = 'Tell us a little more (10+ characters)'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      await onSubmit?.(v)
      toast.success({ title: 'Message sent', description: "We'll get back to you shortly." })
      setV({ name: '', email: '', phone: '', message: '' })
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={cn('grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16', className)}>
      <div className="space-y-5">
        {details.map((d) => {
          const inner = (
            <>
              <span className={cn('grid size-11 shrink-0 place-items-center rounded-box', dark ? 'bg-white/12 text-white' : 'bg-primary/10 text-primary-ink')}>{renderIcon(d.icon, 'size-5')}</span>
              <span>
                <span className={cn('block text-sm font-semibold', t.heading)}>{d.label}</span>
                <span className={cn('block text-sm', t.body)}>{d.value}</span>
              </span>
            </>
          )
          return d.href ? <a key={d.label} href={d.href} className="flex gap-4 rounded-ctl hover:opacity-90">{inner}</a> : <div key={d.label} className="flex gap-4">{inner}</div>
        })}
        {aside}
      </div>
      <form onSubmit={submit} noValidate className="rounded-card border border-line bg-surface p-6 text-fg shadow-sm sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" required error={errors.name}>
            <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} autoComplete="name" />
          </Field>
          <Field label="Email" required error={errors.email}>
            <Input type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoComplete="email" />
          </Field>
          <Field label="Phone" optional className="sm:col-span-2">
            <Input type="tel" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} autoComplete="tel" />
          </Field>
          <Field label="Message" required error={errors.message} className="sm:col-span-2">
            <Textarea rows={5} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} />
          </Field>
        </div>
        <Button type="submit" loading={busy} className="mt-6" block>{submitLabel}</Button>
      </form>
    </div>
  )
}

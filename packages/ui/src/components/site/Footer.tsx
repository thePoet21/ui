import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { KLink } from '../../theme/PoetProvider'
import { Icon } from '../../icons/Icon'
import { Button, OnBrandContext } from '../Button'
import { Container, useSiteTone, type ContainerSize } from './Section'

export interface SocialLink {
  /** Icon name: facebook, instagram, linkedin, x, youtube, whatsapp, github, tiktok, mail, phone, globe… */
  icon: string
  href: string
  label: string
}

export function SocialLinks({ links, size = 'md', className }: { links: SocialLink[]; size?: 'sm' | 'md'; className?: string }) {
  const { dark } = useSiteTone()
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          aria-label={l.label}
          target="_blank"
          rel="noreferrer noopener"
          className={cn('poet-focus grid place-items-center rounded-full border transition', size === 'sm' ? 'size-8' : 'size-10', dark ? 'border-white/15 text-white/80 hover:bg-white/10 hover:text-white' : 'border-line text-muted hover:border-primary/40 hover:bg-primary/5 hover:text-primary-ink')}
        >
          <Icon name={l.icon} size={size === 'sm' ? 15 : 18} />
        </a>
      ))}
    </div>
  )
}

export interface FooterColumn {
  title: string
  links: { label: string; href: string; badge?: string }[]
}

export interface FooterProps {
  logo?: ReactNode
  brand?: string
  description?: ReactNode
  columns?: FooterColumn[]
  socials?: SocialLink[]
  /** Newsletter form, contact block, app badges… shown beside the brand. */
  extra?: ReactNode
  copyright?: ReactNode
  legal?: { label: string; href: string }[]
  /**
   * columns  — brand + link columns (default)
   * simple   — one row: brand, links, socials
   * centered — stacked and centered
   */
  variant?: 'columns' | 'simple' | 'centered'
  tone?: 'default' | 'muted' | 'dark' | 'brand'
  size?: ContainerSize
  className?: string
}

/** Site footer: columns, simple or centered; light, muted, dark or brand. */
export function Footer({ logo, brand, description, columns = [], socials, extra, copyright, legal = [], variant = 'columns', tone = 'dark', size = 'xl', className }: FooterProps) {
  const dark = tone === 'dark' || tone === 'brand'
  const year = new Date().getFullYear()
  const text = dark ? 'text-white/70' : 'text-muted'
  const head = dark ? 'text-white' : 'text-fg'
  const link = cn('text-sm transition', dark ? 'text-white/70 hover:text-white' : 'text-muted hover:text-fg')
  const brandBlock = (
    <div className={cn(variant === 'centered' && 'flex flex-col items-center text-center')}>
      {(logo || brand) && (
        <div className={cn('flex items-center gap-2.5', head)}>
          {logo}
          {brand && <span className="font-display text-lg font-bold tracking-tight">{brand}</span>}
        </div>
      )}
      {description && <p className={cn('mt-4 max-w-sm text-sm leading-relaxed', text)}>{description}</p>}
      {socials && <SocialLinks links={socials} className={cn('mt-6', variant === 'centered' && 'justify-center')} />}
    </div>
  )
  return (
    <OnBrandContext.Provider value={dark}>
      <footer className={cn(tone === 'default' && 'border-t border-line bg-surface', tone === 'muted' && 'bg-subtle', tone === 'dark' && 'bg-[#0b1020]', tone === 'brand' && 'bg-primary-strong', className)}>
        <Container size={size} className={cn(variant === 'simple' ? 'py-10' : 'py-14 sm:py-16')}>
          {variant === 'columns' && (
            <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
              <div className="space-y-8">
                {brandBlock}
                {extra}
              </div>
              <div className={cn('grid gap-8', columns.length >= 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3')}>
                {columns.map((c) => (
                  <nav key={c.title} aria-label={c.title}>
                    <h3 className={cn('text-sm font-semibold', head)}>{c.title}</h3>
                    <ul className="mt-4 space-y-3">
                      {c.links.map((l) => (
                        <li key={l.label}>
                          <KLink href={l.href} className={link}>
                            {l.label}
                          </KLink>
                          {l.badge && <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary-ink">{l.badge}</span>}
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
            </div>
          )}
          {variant === 'simple' && (
            <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
              <div className={cn('flex items-center gap-2.5', head)}>
                {logo}
                {brand && <span className="font-display font-bold">{brand}</span>}
              </div>
              <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                {columns.flatMap((c) => c.links).map((l) => (
                  <KLink key={l.label + l.href} href={l.href} className={link}>
                    {l.label}
                  </KLink>
                ))}
              </nav>
              {socials && <SocialLinks links={socials} size="sm" />}
            </div>
          )}
          {variant === 'centered' && (
            <div className="space-y-8">
              {brandBlock}
              <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                {columns.flatMap((c) => c.links).map((l) => (
                  <KLink key={l.label + l.href} href={l.href} className={link}>
                    {l.label}
                  </KLink>
                ))}
              </nav>
              {extra && <div className="flex justify-center">{extra}</div>}
            </div>
          )}
          <div className={cn('mt-10 flex flex-col items-center justify-between gap-4 border-t pt-6 text-sm sm:flex-row', dark ? 'border-white/10' : 'border-line', variant === 'simple' && 'mt-8')}>
            <p className={text}>{copyright ?? `© ${year} ${brand ?? ''}. All rights reserved.`}</p>
            {legal.length > 0 && (
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {legal.map((l) => (
                  <KLink key={l.label} href={l.href} className={link}>
                    {l.label}
                  </KLink>
                ))}
              </div>
            )}
          </div>
        </Container>
      </footer>
    </OnBrandContext.Provider>
  )
}

/** Cookie / privacy consent bar. Remembers the choice in localStorage under `storageKey`. */
export function CookieBanner({ message, policyHref, onAccept, onDecline, storageKey = 'poet:cookie-consent', position = 'bottom' }: { message?: ReactNode; policyHref?: string; onAccept?: () => void; onDecline?: () => void; storageKey?: string; position?: 'bottom' | 'bottom-left' }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    try {
      setShow(!localStorage.getItem(storageKey))
    } catch {
      setShow(true)
    }
  }, [storageKey])
  const decide = (v: 'accepted' | 'declined') => {
    try {
      localStorage.setItem(storageKey, v)
    } catch {
      /* private mode */
    }
    setShow(false)
    if (v === 'accepted') onAccept?.()
    else onDecline?.()
  }
  if (!show) return null
  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie consent" className={cn('fixed z-50 animate-poet-slide-up', position === 'bottom' ? 'inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-6' : 'bottom-4 left-4 right-4 sm:right-auto sm:w-[420px]')}>
      <div className="mx-auto flex max-w-4xl flex-col gap-4 rounded-card border border-line bg-surface p-5 text-fg shadow-2xl shadow-black/15 sm:flex-row sm:items-center">
        <Icon name="cookie" size={28} className="hidden shrink-0 text-primary-ink sm:block" />
        <p className="flex-1 text-sm text-muted">
          {message ?? 'We use cookies to keep the site working and to understand how it is used.'}{' '}
          {policyHref && (
            <KLink href={policyHref} className="font-medium text-primary-ink underline-offset-4 hover:underline">
              Privacy policy
            </KLink>
          )}
        </p>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" onClick={() => decide('declined')}>Decline</Button>
          <Button size="sm" onClick={() => decide('accepted')}>Accept</Button>
        </div>
      </div>
    </div>
  )
}

/** Floating "back to top" button that appears after scrolling. */
export function BackToTop({ after = 600 }: { after?: number }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > after)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [after])
  if (!show) return null
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="poet-focus fixed bottom-6 right-6 z-40 grid size-11 place-items-center rounded-full bg-primary text-primary-fg shadow-lg shadow-primary/30 transition hover:bg-primary-strong animate-poet-fade"
    >
      <Icon name="arrow-up" size={18} />
    </button>
  )
}

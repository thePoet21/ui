import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Container, Eyebrow, SiteSection, useToneText, type ContainerSize, type SiteTone } from './Section'

export interface HeroProps {
  /**
   * centered   — text in the middle, media below
   * split      — text left, media right (or `reverse`)
   * background — full-bleed image/gradient behind centered text
   * minimal    — big headline only, left aligned
   */
  variant?: 'centered' | 'split' | 'background' | 'minimal'
  tone?: SiteTone
  eyebrow?: ReactNode
  title: ReactNode
  description?: ReactNode
  /** Buttons. */
  actions?: ReactNode
  /** Image, mockup, video or illustration. */
  media?: ReactNode
  /** Background image URL (variant="background" or tone="image"). */
  image?: string
  overlay?: number
  /** Extra row under the actions: trust badges, ratings, stats, logos. */
  footnote?: ReactNode
  reverse?: boolean
  /** Fill the viewport height. */
  fullHeight?: boolean
  /** Leave room for a transparent/fixed navbar above. */
  underNav?: boolean
  size?: ContainerSize
  className?: string
  /** Decorative background (grid + glow). */
  decor?: boolean
}

function Decor({ dark }: { dark: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={cn('absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full blur-3xl', dark ? 'bg-white/10' : 'bg-primary/15')} />
      <svg className={cn('absolute inset-0 h-full w-full', dark ? 'opacity-[0.07]' : 'opacity-[0.35]')}>
        <defs>
          <pattern id="poet-hero-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke={dark ? '#ffffff' : 'var(--poet-line)'} strokeWidth="1" />
          </pattern>
          <radialGradient id="poet-hero-fade" cx="50%" cy="0%" r="75%">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="poet-hero-mask">
            <rect width="100%" height="100%" fill="url(#poet-hero-fade)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="url(#poet-hero-grid)" mask="url(#poet-hero-mask)" />
      </svg>
    </div>
  )
}

function Copy({ eyebrow, title, description, actions, footnote, center, big }: { eyebrow?: ReactNode; title: ReactNode; description?: ReactNode; actions?: ReactNode; footnote?: ReactNode; center: boolean; big?: boolean }) {
  const t = useToneText()
  return (
    <div className={cn('relative', center && 'mx-auto max-w-3xl text-center')}>
      {eyebrow && <div className="mb-5">{typeof eyebrow === 'string' ? <Eyebrow>{eyebrow}</Eyebrow> : eyebrow}</div>}
      <h1 className={cn('font-display font-semibold tracking-tight', big ? 'text-5xl leading-[1.02] sm:text-6xl lg:text-7xl' : 'text-4xl leading-[1.08] sm:text-5xl lg:text-6xl', t.heading)}>{title}</h1>
      {description && <p className={cn('mt-6 text-lg leading-relaxed sm:text-xl', t.body, center && 'mx-auto max-w-2xl')}>{description}</p>}
      {actions && <div className={cn('mt-8 flex flex-wrap gap-3', center && 'justify-center')}>{actions}</div>}
      {footnote && <div className={cn('mt-8 text-sm', t.subtle, center && 'flex justify-center')}>{footnote}</div>}
    </div>
  )
}

/** Hero section with four layouts, any tone, and slots for media and trust signals. */
export function Hero({ variant = 'centered', tone, eyebrow, title, description, actions, media, image, overlay = 0.55, footnote, reverse, fullHeight, underNav, size = 'xl', className, decor = true }: HeroProps) {
  const resolvedTone: SiteTone = tone ?? (variant === 'background' ? (image ? 'image' : 'gradient') : 'default')
  const dark = resolvedTone === 'brand' || resolvedTone === 'dark' || resolvedTone === 'gradient' || resolvedTone === 'image'
  const pad = cn(underNav ? 'pt-32 sm:pt-40' : 'pt-16 sm:pt-24', 'pb-16 sm:pb-24', fullHeight && 'flex min-h-[100svh] items-center')
  return (
    <SiteSection tone={resolvedTone} image={image} overlay={overlay} padding="none" bleed className={cn(pad, className)}>
      {decor && variant !== 'background' && <Decor dark={dark} />}
      <Container size={size} className="relative">
        {variant === 'split' ? (
          <div className={cn('grid items-center gap-12 lg:grid-cols-2 lg:gap-16', reverse && 'lg:[&>*:first-child]:order-2')}>
            <Copy eyebrow={eyebrow} title={title} description={description} actions={actions} footnote={footnote} center={false} />
            {media && <div className="relative">{media}</div>}
          </div>
        ) : variant === 'minimal' ? (
          <div className="max-w-4xl">
            <Copy eyebrow={eyebrow} title={title} description={description} actions={actions} footnote={footnote} center={false} big />
          </div>
        ) : (
          <>
            <Copy eyebrow={eyebrow} title={title} description={description} actions={actions} footnote={footnote} center />
            {media && <div className="relative mx-auto mt-14 max-w-5xl sm:mt-16">{media}</div>}
          </>
        )}
      </Container>
    </SiteSection>
  )
}

/** Browser window frame for product screenshots or live component previews. */
export function BrowserMockup({ children, url = 'app.example.com', className }: { children: ReactNode; url?: string; className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-card border border-line bg-surface text-fg shadow-2xl shadow-black/15', className)}>
      <div className="flex items-center gap-2 border-b border-line bg-subtle px-4 py-2.5">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 hidden flex-1 truncate rounded-md bg-surface px-3 py-1 text-center text-xs text-muted sm:block">{url}</span>
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

/** Phone frame for app screenshots. */
export function PhoneMockup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('mx-auto w-[280px] rounded-[44px] border-[10px] border-[#11131a] bg-[#11131a] shadow-2xl shadow-black/25', className)}>
      <div className="relative overflow-hidden rounded-[34px] bg-surface text-fg">
        <div className="absolute left-1/2 top-2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-[#11131a]" />
        <div className="aspect-[9/19.5] overflow-hidden">{children}</div>
      </div>
    </div>
  )
}

/** Neutral image placeholder that follows the theme (use until real photos are ready). */
export function MediaPlaceholder({ ratio = '16/10', label, className, icon = true }: { ratio?: string; label?: string; className?: string; icon?: boolean }) {
  return (
    <div className={cn('relative grid place-items-center overflow-hidden rounded-card text-primary-ink', className)} style={{ aspectRatio: ratio, background: 'linear-gradient(135deg, color-mix(in oklab, var(--poet-primary) 16%, var(--poet-surface)), color-mix(in oklab, var(--poet-primary) 5%, var(--poet-surface)))' }}>
      <svg aria-hidden className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice">
        <circle cx="330" cy="40" r="90" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
        <circle cx="60" cy="230" r="120" fill="currentColor" fillOpacity="0.08" />
        <path d="M0 200 Q100 140 200 180 T400 150 V250 H0Z" fill="currentColor" fillOpacity="0.1" />
      </svg>
      {(icon || label) && (
        <div className="relative flex flex-col items-center gap-2 text-sm font-medium">
          {icon && (
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="4" width="18" height="16" rx="2.5" />
              <circle cx="8.5" cy="9.5" r="1.8" />
              <path d="M21 15.5l-5-5-9 9.5" />
            </svg>
          )}
          {label}
        </div>
      )}
    </div>
  )
}

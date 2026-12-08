import { createContext, useContext, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { OnBrandContext } from '../Button'

/**
 * Website building blocks share one idea: every section has a `tone`
 * (light, muted, brand, dark, gradient or image) and everything inside adapts —
 * text colours, cards, buttons — so one set of blocks can be styled into very
 * different site designs without touching their internals.
 */

export type SiteTone = 'default' | 'muted' | 'brand' | 'dark' | 'gradient' | 'image'

interface ToneInfo {
  tone: SiteTone
  /** True on dark backgrounds (brand, dark, gradient, image). */
  dark: boolean
}
const ToneContext = createContext<ToneInfo>({ tone: 'default', dark: false })
export const useSiteTone = () => useContext(ToneContext)

/** Text helpers that follow the section tone. */
export function useToneText() {
  const { dark } = useSiteTone()
  return {
    heading: dark ? 'text-white' : 'text-fg',
    body: dark ? 'text-white/80' : 'text-muted',
    subtle: dark ? 'text-white/60' : 'text-muted',
    accent: dark ? 'text-white' : 'text-primary-ink',
    card: dark ? 'border-white/12 bg-white/[0.06] text-white' : 'border-line bg-surface text-fg shadow-xs',
    line: dark ? 'border-white/12' : 'border-line',
  }
}

const TONE_BG: Record<SiteTone, string> = {
  default: 'bg-canvas',
  muted: 'bg-subtle',
  brand: 'bg-primary',
  dark: 'bg-[#0b1020]',
  gradient: '',
  image: 'bg-[#0b1020] bg-cover bg-center',
}

const WIDTH = { sm: 'max-w-3xl', md: 'max-w-5xl', lg: 'max-w-6xl', xl: 'max-w-7xl', full: 'max-w-none' }
export type ContainerSize = keyof typeof WIDTH

/** Centered, padded content width. */
export function Container({ children, size = 'xl', className, as: As = 'div' }: { children: ReactNode; size?: ContainerSize; className?: string; as?: ElementType }) {
  return <As className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', WIDTH[size], className)}>{children}</As>
}

export interface SiteSectionProps {
  children?: ReactNode
  id?: string
  tone?: SiteTone
  /** Background image URL for tone="image". */
  image?: string
  /** Darkening over the image, 0–1 (default 0.55). */
  overlay?: number
  /** Vertical rhythm. */
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  size?: ContainerSize
  /** Section heading block (rendered above children). */
  eyebrow?: ReactNode
  title?: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  /** Content placed beside the heading (e.g. a "View all" button). */
  headingAction?: ReactNode
  className?: string
  containerClassName?: string
  /** Render without the inner Container (full-bleed children). */
  bleed?: boolean
  style?: CSSProperties
}

const PAD = { none: '', sm: 'py-10 sm:py-12', md: 'py-14 sm:py-20', lg: 'py-20 sm:py-28', xl: 'py-28 sm:py-36' }

/** A page section: tone, spacing, optional heading, and a container. */
export function SiteSection({
  children,
  id,
  tone = 'default',
  image,
  overlay = 0.55,
  padding = 'md',
  size = 'xl',
  eyebrow,
  title,
  description,
  align = 'center',
  headingAction,
  className,
  containerClassName,
  bleed,
  style,
}: SiteSectionProps) {
  const dark = tone === 'brand' || tone === 'dark' || tone === 'gradient' || tone === 'image'
  const bg: CSSProperties =
    tone === 'gradient'
      ? { background: 'linear-gradient(135deg, var(--poet-header-from), var(--poet-header-to))' }
      : tone === 'image' && image
        ? { backgroundImage: `linear-gradient(rgba(5,8,18,${overlay}), rgba(5,8,18,${overlay})), url("${image}")` }
        : {}
  const heading = (eyebrow || title || description) && <SectionHeading eyebrow={eyebrow} title={title} description={description} align={align} action={headingAction} />
  return (
    <ToneContext.Provider value={{ tone, dark }}>
      <OnBrandContext.Provider value={dark}>
        <section id={id} className={cn('relative scroll-mt-20 overflow-hidden', TONE_BG[tone], PAD[padding], dark && 'text-white', className)} style={{ ...bg, ...style }}>
          {bleed ? (
            <>
              {heading && <Container size={size}>{heading}</Container>}
              {children}
            </>
          ) : (
            <Container size={size} className={containerClassName}>
              {heading}
              {children}
            </Container>
          )}
        </section>
      </OnBrandContext.Provider>
    </ToneContext.Provider>
  )
}

/** Small label above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  const { dark } = useSiteTone()
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em]',
        dark ? 'bg-white/12 text-white ring-1 ring-white/20' : 'bg-primary/10 text-primary-ink',
        className,
      )}
    >
      {children}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, description, align = 'center', action, className }: { eyebrow?: ReactNode; title?: ReactNode; description?: ReactNode; align?: 'left' | 'center'; action?: ReactNode; className?: string }) {
  const t = useToneText()
  const center = align === 'center'
  return (
    <div className={cn('mb-10 sm:mb-14', center ? 'mx-auto max-w-3xl text-center' : 'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className={cn(!center && 'max-w-2xl')}>
        {eyebrow && <div className="mb-4">{typeof eyebrow === 'string' ? <Eyebrow>{eyebrow}</Eyebrow> : eyebrow}</div>}
        {title && <h2 className={cn('font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl', t.heading)}>{title}</h2>}
        {description && <p className={cn('mt-4 text-base leading-relaxed sm:text-lg', t.body)}>{description}</p>}
      </div>
      {action && <div className={cn(center && 'mt-6 flex justify-center')}>{action}</div>}
    </div>
  )
}

/** Emphasised words inside a title: <>Build <Highlight>faster</Highlight></> */
export function Highlight({ children, variant = 'color' }: { children: ReactNode; variant?: 'color' | 'underline' | 'marker' }) {
  const { dark } = useSiteTone()
  if (variant === 'underline')
    return <span className={cn('underline decoration-4 underline-offset-[6px]', dark ? 'decoration-secondary' : 'decoration-primary/40')}>{children}</span>
  if (variant === 'marker') return <span className={cn('rounded-md px-1.5', dark ? 'bg-white/15' : 'bg-secondary/40')}>{children}</span>
  return <span className={dark ? 'text-secondary' : 'text-primary-ink'}>{children}</span>
}

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useEscape, useMediaQuery, useOutside, useScrollLock } from '../../lib/hooks'
import { KLink, usePoetOptional } from '../../theme/PoetProvider'
import { Icon } from '../../icons/Icon'
import { OnBrandContext, renderIcon, type IconLike } from '../Button'
import { Container, type ContainerSize } from './Section'

export interface NavLink {
  label: string
  href?: string
  /** Dropdown entries (simple list or mega menu with descriptions/icons). */
  items?: { label: string; href: string; description?: string; icon?: IconLike }[]
  /** Highlighted entry shown at the bottom of a dropdown. */
  footer?: ReactNode
}

export interface NavbarProps {
  /** Logo: an <img>/<svg>, or text. */
  logo?: ReactNode
  brand?: string
  brandHref?: string
  links?: NavLink[]
  /** Right-side buttons (Sign in / Get started…). */
  actions?: ReactNode
  /**
   * solid    — surface background with a bottom border
   * blur     — translucent with backdrop blur
   * transparent — sits over a hero; turns solid after scrolling
   * floating — rounded bar with margin, like an island
   * brand    — primary-coloured bar
   */
  variant?: 'solid' | 'blur' | 'transparent' | 'floating' | 'brand'
  sticky?: boolean
  /** Link alignment on desktop. */
  align?: 'left' | 'center' | 'right'
  size?: ContainerSize
  className?: string
}

function Dropdown({ link, dark, active }: { link: NavLink; dark: boolean; active: boolean }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useOutside([ref], () => setOpen(false), open)
  useEscape(() => setOpen(false), open)
  const mega = (link.items ?? []).some((i) => i.description || i.icon)
  const show = () => {
    if (timer.current) clearTimeout(timer.current)
    setOpen(true)
  }
  const hide = () => {
    timer.current = setTimeout(() => setOpen(false), 120)
  }
  return (
    <div ref={ref} className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className={cn('poet-focus inline-flex items-center gap-1 rounded-ctl px-3 py-2 text-sm font-medium transition', dark ? 'text-white/85 hover:bg-white/10 hover:text-white' : 'text-fg/80 hover:bg-subtle hover:text-fg', active && (dark ? 'text-white' : 'text-primary-ink'))}
      >
        {link.label}
        <Icon name="chevron-down" size={14} className={cn('transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className={cn('absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2', mega ? 'w-[min(560px,90vw)]' : 'w-56')}>
          <div className="animate-poet-pop rounded-box border border-line bg-surface p-2 text-fg shadow-xl shadow-black/10">
            <div className={cn(mega && 'grid gap-1 sm:grid-cols-2')}>
              {link.items!.map((it) => (
                <KLink key={it.href + it.label} href={it.href} onClick={() => setOpen(false)} className="poet-focus flex items-start gap-3 rounded-[calc(var(--poet-radius-box)-2px)] p-2.5 transition hover:bg-subtle">
                  {it.icon && <span className="grid size-9 shrink-0 place-items-center rounded-ctl bg-primary/10 text-primary-ink">{renderIcon(it.icon, 'size-[18px]')}</span>}
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{it.label}</span>
                    {it.description && <span className="mt-0.5 block text-xs leading-relaxed text-muted">{it.description}</span>}
                  </span>
                </KLink>
              ))}
            </div>
            {link.footer && <div className="mt-2 border-t border-line px-2.5 pt-2.5 text-sm">{link.footer}</div>}
          </div>
        </div>
      )}
    </div>
  )
}

/** Website header: logo, links with dropdowns/mega menus, actions, mobile menu. */
export function Navbar({ logo, brand, brandHref = '/', links = [], actions, variant = 'solid', sticky = true, align = 'center', size = 'xl', className }: NavbarProps) {
  const poet = usePoetOptional()
  const path = poet?.currentPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [menuTop, setMenuTop] = useState(64)
  const desktop = useMediaQuery('(min-width: 1024px)')
  useScrollLock(mobile && !desktop)
  useEscape(() => setMobile(false), mobile)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => setMobile(false), [path, desktop])

  const overHero = variant === 'transparent' && !scrolled && !mobile
  const dark = overHero || variant === 'brand'
  const isActive = (href?: string) => !!href && (href === '/' ? path === '/' : path.startsWith(href))

  const bar = cn(
    'transition-all duration-300',
    variant === 'solid' && 'border-b border-line bg-surface',
    variant === 'blur' && 'border-b border-line/70 bg-surface/80 backdrop-blur-md supports-[backdrop-filter]:bg-surface/70',
    variant === 'transparent' && (overHero ? 'bg-transparent' : 'border-b border-line bg-surface/90 shadow-sm backdrop-blur-md'),
    variant === 'brand' && 'bg-primary',
    variant === 'floating' && 'mx-3 mt-3 rounded-card border border-line bg-surface/90 shadow-lg shadow-black/5 backdrop-blur-md sm:mx-6',
  )

  const linkCls = (active: boolean) =>
    cn('poet-focus rounded-ctl px-3 py-2 text-sm font-medium transition', dark ? 'text-white/85 hover:bg-white/10 hover:text-white' : 'text-fg/80 hover:bg-subtle hover:text-fg', active && (dark ? 'text-white' : 'text-primary-ink'))

  return (
    <header className={cn(sticky ? 'sticky top-0' : 'relative', variant === 'transparent' && '-mb-16', variant === 'floating' && '-mb-[76px]', 'z-40', className)}>
      <div ref={barRef} className={bar}>
        <Container size={size} className="flex h-16 items-center gap-4">
          <KLink href={brandHref} className={cn('poet-focus flex shrink-0 items-center gap-2.5 rounded-ctl', dark ? 'text-white' : 'text-fg')}>
            {logo}
            {brand && <span className="font-display text-lg font-bold tracking-tight">{brand}</span>}
          </KLink>
          <nav aria-label="Main" className={cn('hidden flex-1 items-center gap-1 lg:flex', align === 'center' && 'justify-center', align === 'right' && 'justify-end')}>
            {links.map((l) =>
              l.items?.length ? (
                <Dropdown key={l.label} link={l} dark={dark} active={l.items.some((i) => isActive(i.href))} />
              ) : (
                <KLink key={l.label} href={l.href ?? '#'} className={linkCls(isActive(l.href))} aria-current={isActive(l.href) ? 'page' : undefined}>
                  {l.label}
                </KLink>
              ),
            )}
          </nav>
          <OnBrandContext.Provider value={dark}>
            <div className={cn('ml-auto hidden items-center gap-2 lg:flex', align === 'right' && 'ml-2')}>{actions}</div>
          </OnBrandContext.Provider>
          <button
            type="button"
            onClick={() => {
              setMenuTop(Math.round(barRef.current?.getBoundingClientRect().bottom ?? 64))
              setMobile((m) => !m)
            }}
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            aria-expanded={mobile}
            className={cn('poet-focus ml-auto grid size-10 place-items-center rounded-ctl lg:hidden', dark ? 'text-white hover:bg-white/10' : 'text-fg hover:bg-subtle')}
          >
            <Icon name={mobile ? 'close' : 'menu'} size={22} />
          </button>
        </Container>
      </div>

      {mobile && !desktop && (
        <div className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto border-t border-line bg-surface animate-poet-fade lg:hidden" style={{ top: menuTop }}>
          <Container className="flex flex-col gap-1 py-4">
            {links.map((l) =>
              l.items?.length ? (
                <div key={l.label} className="border-b border-line">
                  <button type="button" onClick={() => setOpenGroup(openGroup === l.label ? null : l.label)} aria-expanded={openGroup === l.label} className="flex w-full items-center justify-between py-3.5 text-base font-semibold">
                    {l.label}
                    <Icon name="chevron-down" size={18} className={cn('text-muted transition-transform', openGroup === l.label && 'rotate-180')} />
                  </button>
                  {openGroup === l.label && (
                    <div className="space-y-1 pb-3">
                      {l.items.map((it) => (
                        <KLink key={it.href + it.label} href={it.href} onClick={() => setMobile(false)} className="flex items-center gap-3 rounded-ctl px-2 py-2.5 hover:bg-subtle">
                          {it.icon && <span className="text-primary-ink">{renderIcon(it.icon, 'size-5')}</span>}
                          <span>
                            <span className="block text-sm font-medium">{it.label}</span>
                            {it.description && <span className="block text-xs text-muted">{it.description}</span>}
                          </span>
                        </KLink>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <KLink key={l.label} href={l.href ?? '#'} onClick={() => setMobile(false)} className={cn('border-b border-line py-3.5 text-base font-semibold', isActive(l.href) && 'text-primary-ink')}>
                  {l.label}
                </KLink>
              ),
            )}
            {actions && <div className="mt-4 flex flex-col gap-2 [&>*]:w-full">{actions}</div>}
          </Container>
        </div>
      )}
    </header>
  )
}

/** Thin strip above the navbar for news, offers or notices. */
export function AnnouncementBar({ children, href, linkLabel = 'Learn more', tone = 'brand', onDismiss, icon }: { children: ReactNode; href?: string; linkLabel?: string; tone?: 'brand' | 'dark' | 'muted'; onDismiss?: () => void; icon?: IconLike }) {
  return (
    <div className={cn('relative text-sm', tone === 'brand' && 'bg-primary text-primary-fg', tone === 'dark' && 'bg-[#0b1020] text-white', tone === 'muted' && 'border-b border-line bg-subtle text-fg')}>
      <Container className="flex min-h-10 items-center justify-center gap-2 py-2 pr-10 text-center">
        {icon && renderIcon(icon, 'size-4 shrink-0')}
        <span>{children}</span>
        {href && (
          <KLink href={href} className="inline-flex items-center gap-1 font-semibold underline-offset-4 hover:underline">
            {linkLabel}
            <Icon name="arrow-right" size={14} />
          </KLink>
        )}
      </Container>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-ctl opacity-80 hover:bg-black/10 hover:opacity-100">
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  )
}

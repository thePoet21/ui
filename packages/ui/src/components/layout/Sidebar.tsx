import { useMemo, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { ChevronDown, SearchIcon } from '../../icons'
import { KLink, useKilnOptional } from '../../theme/KilnProvider'
import { renderIcon, type IconLike } from '../Button'

export interface NavItem {
  label: string
  href: string
  icon?: IconLike
  badge?: number | string
  /** Only active on an exact path match (use for "/" or overview routes). */
  exact?: boolean
  /** Nested links shown in a collapsible sub-list. */
  children?: NavItem[]
  hidden?: boolean
}

export interface NavGroup {
  title?: string
  items: NavItem[]
}

export interface Brand {
  name: string
  subtitle?: string
  /** Logo element (img/svg). Falls back to an initial on a primary tile. */
  logo?: ReactNode
  href?: string
}

/** Finds the single best-matching href (longest prefix on a segment boundary). */
export function activeHref(groups: NavGroup[], path: string) {
  let best: string | null = null
  const visit = (items: NavItem[]) =>
    items.forEach((it) => {
      if (it.hidden) return
      const match = it.exact ? path === it.href : path === it.href || path.startsWith(it.href.endsWith('/') ? it.href : it.href + '/')
      if (match && (!best || it.href.length > best.length)) best = it.href
      if (it.children) visit(it.children)
    })
  groups.forEach((g) => visit(g.items))
  return best as string | null
}

export function BrandMark({ brand, collapsed, className }: { brand: Brand; collapsed?: boolean; className?: string }) {
  const inner = (
    <span className={cn('flex min-w-0 items-center gap-3', className)}>
      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-ctl bg-primary text-base font-bold text-primary-fg shadow-sm">
        {brand.logo ?? brand.name.charAt(0)}
      </span>
      {!collapsed && (
        <span className="min-w-0">
          <span className="block truncate font-display text-base font-bold leading-tight text-sidebar-strong">{brand.name}</span>
          {brand.subtitle && <span className="block truncate text-[11px] font-medium uppercase tracking-[0.14em] text-sidebar-fg">{brand.subtitle}</span>}
        </span>
      )}
    </span>
  )
  return brand.href ? (
    <KLink href={brand.href} className="kiln-focus block rounded-ctl">
      {inner}
    </KLink>
  ) : (
    inner
  )
}

function Badge({ value, active }: { value: number | string; active: boolean }) {
  if (value === 0 || value === '') return null
  return (
    <span
      className={cn(
        'ml-auto min-w-5 shrink-0 rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold leading-none',
        active ? 'bg-sidebar-active-fg/15 text-sidebar-active-fg' : 'bg-danger text-white',
      )}
    >
      {value}
    </span>
  )
}

function Item({ item, active, collapsed, depth = 0, onNavigate }: { item: NavItem; active: string | null; collapsed?: boolean; depth?: number; onNavigate?: () => void }) {
  const childActive = !!item.children?.some((c) => c.href === active || c.children?.some((cc) => cc.href === active))
  const [open, setOpen] = useState(childActive)
  const isActive = active === item.href
  const base = cn(
    'kiln-focus group relative flex w-full items-center gap-3 rounded-ctl text-sm font-medium transition',
    collapsed ? 'justify-center p-2.5' : depth ? 'py-1.5 pl-10 pr-3 text-[13px]' : 'px-3 py-2',
    isActive ? 'bg-sidebar-active text-sidebar-active-fg shadow-sm' : 'text-sidebar-fg hover:bg-sidebar-hover hover:text-sidebar-strong',
  )
  const icon = item.icon ? <span className={cn('shrink-0', !isActive && 'opacity-80')}>{renderIcon(item.icon, 'size-[18px]')}</span> : null

  if (item.children?.length && !collapsed) {
    return (
      <li>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className={cn(base, childActive && !isActive && 'text-sidebar-strong')}>
          {icon}
          <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
          {item.badge != null && <Badge value={item.badge} active={false} />}
          <ChevronDown size={14} className={cn('shrink-0 opacity-60 transition-transform', open && 'rotate-180')} />
        </button>
        {open && (
          <ul className="mt-0.5 space-y-0.5">
            {item.children
              .filter((c) => !c.hidden)
              .map((c) => (
                <Item key={c.href} item={c} active={active} depth={depth + 1} onNavigate={onNavigate} />
              ))}
          </ul>
        )}
      </li>
    )
  }

  return (
    <li>
      <KLink href={item.href} className={base} aria-current={isActive ? 'page' : undefined} title={collapsed ? item.label : undefined} onClick={onNavigate}>
        {icon}
        {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
        {!collapsed && item.badge != null && <Badge value={item.badge} active={isActive} />}
        {collapsed && item.badge ? <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-danger" /> : null}
      </KLink>
    </li>
  )
}

export interface SidebarProps {
  brand: Brand
  nav: NavGroup[]
  /** Pinned under the brand (portal/branch switcher, alerts). */
  header?: ReactNode
  /** Bottom area (user card, settings, sign out). */
  footer?: ReactNode
  /** Filter box over the menu (useful for large ERPs). */
  searchable?: boolean
  collapsed?: boolean
  /** Override the path used for highlighting. */
  currentPath?: string
  onNavigate?: () => void
  className?: string
}

/** Grouped navigation sidebar. Colours follow the theme's sidebar style (light / dark / brand). */
export function Sidebar({ brand, nav, header, footer, searchable, collapsed, currentPath, onNavigate, className }: SidebarProps) {
  const kiln = useKilnOptional()
  const path = currentPath ?? kiln?.currentPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
  const [q, setQ] = useState('')
  const active = useMemo(() => activeHref(nav, path), [nav, path])

  const groups = useMemo(() => {
    const s = q.trim().toLowerCase()
    const keep = (it: NavItem): NavItem | null => {
      if (it.hidden) return null
      if (!s) return it
      const kids = it.children?.map(keep).filter(Boolean) as NavItem[] | undefined
      if (it.label.toLowerCase().includes(s)) return it
      return kids?.length ? { ...it, children: kids } : null
    }
    return nav.map((g) => ({ ...g, items: g.items.map(keep).filter(Boolean) as NavItem[] })).filter((g) => g.items.length)
  }, [nav, q])

  return (
    <div className={cn('flex h-full flex-col bg-sidebar text-sidebar-fg', className)}>
      <div className={cn('shrink-0 px-4 pb-3 pt-5', collapsed && 'px-3')}>
        <BrandMark brand={brand} collapsed={collapsed} />
        {header && !collapsed && <div className="mt-4">{header}</div>}
        {searchable && !collapsed && (
          <label className="relative mt-4 block">
            <SearchIcon size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search menu…"
              aria-label="Search menu"
              className="h-9 w-full rounded-ctl border border-sidebar-line bg-sidebar-hover pl-9 pr-3 text-sm text-sidebar-strong outline-none placeholder:text-sidebar-fg/70 focus:border-primary/50 focus:ring-2 focus:ring-primary/25"
            />
          </label>
        )}
      </div>
      <nav className={cn('kiln-scroll min-h-0 flex-1 space-y-5 overflow-y-auto pb-4', collapsed ? 'px-2' : 'px-3')} aria-label="Main">
        {groups.map((g, i) => (
          <div key={g.title ?? i}>
            {g.title && !collapsed && <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-sidebar-section">{g.title}</p>}
            {g.title && collapsed && i > 0 && <div className="mx-2 mb-2 h-px bg-sidebar-line" />}
            <ul className="space-y-0.5">
              {g.items.map((it) => (
                <Item key={it.href + it.label} item={it} active={active} collapsed={collapsed} onNavigate={onNavigate} />
              ))}
            </ul>
          </div>
        ))}
        {!groups.length && <p className="px-3 py-2 text-xs">No matching menu items.</p>}
      </nav>
      {footer && <div className={cn('shrink-0 border-t border-sidebar-line p-3')}>{footer}</div>}
    </div>
  )
}

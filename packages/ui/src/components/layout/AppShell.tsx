import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useEscape, useMediaQuery, useScrollLock } from '../../lib/hooks'
import { BellIcon, ChevronDown, LogoutIcon, MenuIcon, MoonIcon, SidebarIcon, SunIcon, XIcon } from '../../icons'
import { usePoetOptional } from '../../theme/PoetProvider'
import { Avatar } from '../Badge'
import { IconButton } from '../Button'
import { Menu, type MenuEntry } from '../Menu'
import { Sidebar, type Brand, type NavGroup } from './Sidebar'

export interface ShellUser {
  name: string
  role?: string
  email?: string
  avatar?: string
}

export interface ShellNotification {
  id: string | number
  title: ReactNode
  body?: ReactNode
  time?: ReactNode
  unread?: boolean
  href?: string
}

export interface AppShellProps {
  brand: Brand
  nav: NavGroup[]
  user?: ShellUser
  /** Items in the user dropdown (Profile, Settings…). A Sign out item is added when onSignOut is set. */
  userMenu?: MenuEntry[]
  onSignOut?: () => void
  notifications?: ShellNotification[]
  onNotificationsOpen?: () => void
  /** Title shown in the top bar (page headers usually carry the real title). */
  title?: ReactNode
  /** Extra buttons in the top bar, before notifications. */
  actions?: ReactNode
  /** Global search slot in the top bar. */
  search?: ReactNode
  /** Pinned under the brand in the sidebar (portal/branch switcher). */
  sidebarHeader?: ReactNode
  sidebarFooter?: ReactNode
  sidebarSearch?: boolean
  /** Show the light/dark toggle. */
  themeToggle?: boolean
  /** Banner above page content (offline notice, impersonation, restricted access). */
  banner?: ReactNode
  /** Max width of the content column. */
  maxWidth?: 'full' | '7xl' | 'screen-2xl'
  children: ReactNode
}

const COLLAPSE_KEY = 'poet:sidebar-collapsed'

/** NotificationBell: unread count + dropdown list. */
export function NotificationBell({ items, onOpen }: { items: ShellNotification[]; onOpen?: () => void }) {
  const unread = items.filter((n) => n.unread).length
  const poet = usePoetOptional()
  const L = poet?.Link
  return (
    <Menu
      width="w-80"
      items={[]}
      trigger={
        <span className="relative inline-flex" onClick={onOpen}>
          <IconButton icon={BellIcon} label={unread ? `Notifications (${unread} unread)` : 'Notifications'} />
          {unread > 0 && (
            <span className="pointer-events-none absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-white ring-2 ring-surface">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </span>
      }
    >
      <div className="flex items-center justify-between px-3 py-2">
        <p className="font-semibold">Notifications</p>
        {unread > 0 && <span className="text-xs text-muted">{unread} unread</span>}
      </div>
      <ul className="poet-scroll max-h-96 overflow-y-auto">
        {items.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">You're all caught up.</li>}
        {items.map((n) => {
          const content = (
            <div className={cn('flex gap-3 rounded-box px-3 py-2.5 hover:bg-subtle', n.unread && 'bg-primary/5')}>
              <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.unread ? 'bg-primary' : 'bg-transparent')} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-fg">{n.title}</p>
                {n.body && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{n.body}</p>}
                {n.time && <p className="mt-1 text-[11px] text-muted">{n.time}</p>}
              </div>
            </div>
          )
          return <li key={n.id}>{n.href && L ? <L href={n.href} className="block">{content}</L> : content}</li>
        })}
      </ul>
    </Menu>
  )
}

export function ThemeToggle() {
  const poet = usePoetOptional()
  if (!poet) return null
  const dark = poet.isDark
  return <IconButton icon={dark ? SunIcon : MoonIcon} label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={() => poet.setTheme((t) => ({ ...t, mode: dark ? 'light' : 'dark' }))} />
}

function UserButton({ user, items }: { user: ShellUser; items: MenuEntry[] }) {
  return (
    <Menu
      width="w-60"
      items={[{ heading: user.email ?? user.name }, ...items]}
      trigger={
        <button type="button" className="poet-focus flex items-center gap-2.5 rounded-ctl py-1 pl-1 pr-2 hover:bg-subtle">
          <Avatar name={user.name} src={user.avatar} size="sm" />
          <span className="hidden text-left leading-tight md:block">
            <span className="block max-w-40 truncate text-sm font-semibold text-fg">{user.name}</span>
            {user.role && <span className="block max-w-40 truncate text-xs capitalize text-muted">{user.role}</span>}
          </span>
          <ChevronDown size={14} className="hidden text-muted md:block" />
        </button>
      }
    />
  )
}

/**
 * The application frame: sidebar (collapsible on desktop, drawer on mobile),
 * sticky top bar with search / notifications / user menu, and the content column.
 */
export function AppShell({
  brand,
  nav,
  user,
  userMenu = [],
  onSignOut,
  notifications,
  onNotificationsOpen,
  title,
  actions,
  search,
  sidebarHeader,
  sidebarFooter,
  sidebarSearch,
  themeToggle = true,
  banner,
  maxWidth = 'screen-2xl',
  children,
}: AppShellProps) {
  const desktop = useMediaQuery('(min-width: 1024px)')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === '1'
    } catch {
      return false
    }
  })
  const poet = usePoetOptional()

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [collapsed])
  // Close the drawer on navigation and when growing to desktop.
  useEffect(() => setMobileOpen(false), [poet?.currentPath, desktop])
  useScrollLock(mobileOpen && !desktop)
  useEscape(() => setMobileOpen(false), mobileOpen)

  const menu: MenuEntry[] = [...userMenu, ...(onSignOut ? (['divider', { label: 'Sign out', icon: LogoutIcon, danger: true, onSelect: onSignOut }] as MenuEntry[]) : [])]

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      {/* Desktop sidebar */}
      <aside
        data-poet-print="hide"
        className={cn('sticky top-0 hidden h-screen shrink-0 border-r border-sidebar-line transition-[width] duration-200 lg:block', collapsed ? 'w-[76px]' : 'w-[264px]')}
      >
        <Sidebar brand={brand} nav={nav} header={sidebarHeader} footer={sidebarFooter} searchable={sidebarSearch} collapsed={collapsed} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && !desktop && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/45 animate-poet-fade" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-[284px] max-w-[85vw] shadow-2xl animate-poet-fade">
            <Sidebar brand={brand} nav={nav} header={sidebarHeader} footer={sidebarFooter} searchable={sidebarSearch} onNavigate={() => setMobileOpen(false)} />
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute -right-11 top-3 grid size-9 place-items-center rounded-full bg-surface text-fg shadow">
              <XIcon size={18} />
            </button>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header data-poet-print="hide" className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
          <div className="flex h-16 items-center gap-2 px-3 sm:px-5">
            <IconButton icon={MenuIcon} label="Open menu" className="lg:hidden" onClick={() => setMobileOpen(true)} />
            <IconButton icon={SidebarIcon} label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="hidden lg:inline-flex" onClick={() => setCollapsed((c) => !c)} />
            {title && <div className="min-w-0 truncate font-display text-base font-semibold text-fg sm:text-lg">{title}</div>}
            {search && <div className="hidden min-w-0 max-w-md flex-1 md:block">{search}</div>}
            <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
              {actions}
              {themeToggle && <ThemeToggle />}
              {notifications && <NotificationBell items={notifications} onOpen={onNotificationsOpen} />}
              {user && (
                <>
                  <span className="mx-1 hidden h-6 w-px bg-line sm:block" />
                  <UserButton user={user} items={menu} />
                </>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 px-3 py-5 sm:px-5 lg:px-8 lg:py-7">
          <div className={cn('mx-auto w-full', maxWidth === '7xl' ? 'max-w-7xl' : maxWidth === 'screen-2xl' ? 'max-w-screen-2xl' : '')}>
            {banner && <div className="mb-5">{banner}</div>}
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

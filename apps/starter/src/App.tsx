import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AppShell, Input, PoetProvider, icons } from '@thepoet21/ui'
import { nav, system, theme } from './system.config'
import { RouterLink } from './lib/RouterLink'
import { useAuth, AuthProvider } from './lib/auth'
import { notifications } from './data/mock'
import { LoginPage } from './pages/Login'
import { DashboardPage } from './pages/Dashboard'
import { InvoicesPage } from './pages/Invoices'
import { InvoiceDetailPage } from './pages/InvoiceDetail'
import { CustomersPage } from './pages/Customers'
import { ReportsPage } from './pages/Reports'
import { SettingsPage } from './pages/Settings'
import { NotFoundPage } from './pages/NotFound'

function Shell() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  if (!user) return <Navigate to="/login" replace />
  return (
    <AppShell
      brand={{ name: system.name, subtitle: system.subtitle, href: '/' }}
      nav={nav}
      sidebarSearch
      user={user}
      userMenu={[
        { label: 'My profile', icon: 'user', href: '/settings' },
        { label: 'Settings', icon: 'settings', href: '/settings' },
      ]}
      onSignOut={() => {
        signOut()
        navigate('/login')
      }}
      notifications={notifications}
      search={<Input icon={icons.SearchIcon} placeholder="Search invoices, customers…" aria-label="Search" />}
    >
      <Outlet />
    </AppShell>
  )
}

function TitleSync() {
  const { pathname } = useLocation()
  useEffect(() => {
    const page = pathname === '/' ? 'Dashboard' : pathname.split('/')[1].replace(/^\w/, (c) => c.toUpperCase())
    document.title = `${page} · ${system.name}`
  }, [pathname])
  return null
}

export function App() {
  const { pathname } = useLocation()
  return (
    <PoetProvider theme={theme} linkComponent={RouterLink} currentPath={pathname} storageKey={system.themeStorageKey}>
      <AuthProvider>
        <TitleSync />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<Shell />}>
            <Route index element={<DashboardPage />} />
            <Route path="invoices" element={<InvoicesPage />} />
            <Route path="invoices/:id" element={<InvoiceDetailPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </PoetProvider>
  )
}

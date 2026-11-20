/**
 * ─────────────────────────────────────────────────────────────────────────
 *  SYSTEM CONFIG — the one file to edit when turning this starter into a
 *  new system: name, brand, theme, currency, navigation and export footer.
 * ─────────────────────────────────────────────────────────────────────────
 */
// Platform-neutral: imports only @kiln/core, so the web app and the Expo app share this file.
import { presets, registerStatuses, type KilnTheme, type NavConfigGroup as NavGroup } from '@kiln/core'

export const system = {
  name: 'Starter System',
  subtitle: 'Operations',
  /** Short org name printed on exported PDFs. */
  organisation: 'Your Organisation Ltd',
  currency: 'MWK',
  locale: 'en-GB',
  /** Persist theme tweaks made on the Settings page under this key. */
  themeStorageKey: 'starter:theme',
}

/**
 * Start from a preset and override what you need:
 *   presets.pbm          — white sidebar, blue gradient headers (ERP / corporate)
 *   presets.marketplace  — deep-green sidebar, lime active pill, rounded
 *   presets.default | presets.midnight | presets.ember
 */
export const theme: KilnTheme = {
  ...presets.default,
  // primary: '#0f766e',   // your brand colour — accents, icon tints and charts follow it
  // sidebar: 'dark',
  // radius: 'lg',
}

/** Navigation. Add `badge` for counts, `children` for sub-menus, group titles for sections. */
export const nav: NavGroup[] = [
  {
    items: [{ label: 'Dashboard', href: '/', icon: 'dashboard', exact: true }],
  },
  {
    title: 'Finance',
    items: [
      { label: 'Invoices', href: '/invoices', icon: 'invoice', badge: 3 },
      { label: 'Customers', href: '/customers', icon: 'users' },
    ],
  },
  {
    title: 'Insights',
    items: [{ label: 'Reports', href: '/reports', icon: 'chart-bar' }],
  },
  {
    title: 'System',
    items: [{ label: 'Settings', href: '/settings', icon: 'settings' }],
  },
]

/** System-specific statuses (icon + label + tone) used by <StatusBadge>. */
registerStatuses({
  partially_paid: { tone: 'info', label: 'Part paid' },
  sent: { tone: 'info' },
})

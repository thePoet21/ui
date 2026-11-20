# Kiln UI

A universal UI pack for admin systems: the same theme, icons, components and
Excel/PDF export on the **web** (React + Tailwind v4 + Vite) and on **phones and
tablets** (React Native / Expo), plus ready starter apps for both.

```
packages/core      @kiln/core   — platform-free: theme + presets, icon drawings + registry,
                                  statuses, formatters, useForm, dates, Excel writer, PDF layouts
packages/ui        @kiln/ui     — web components (Tailwind v4)
packages/native    @kiln/native — React Native / Expo components (same names and props)
apps/starter       web admin system (copy this per system)
apps/mobile        Expo app that reuses the web starter's config, data and helpers
apps/showcase      every web component and icon, live theme switching
scripts/           create-system.mjs — scaffolds systems/<name> from the starter
```

## Web and mobile from one config

`apps/starter/src/system.config.ts` imports only `@kiln/core`, so the web app and
the Expo app share the same theme, navigation, statuses and demo data
(`apps/mobile/src/shared.ts` re-exports them). Change the brand colour once and
both platforms follow.

| | Web (`@kiln/ui`) | Native (`@kiln/native`) |
|---|---|---|
| Theme | CSS variables from `KilnTheme` | Resolved colour tokens from the same `KilnTheme` |
| Icons | SVG, `<Icon name="payslip" />` | react-native-svg, same names, same `registerIcons()` |
| Tables | `DataTable` (table) | `DataTable` — cards on phones, table on tablets; search, sort, filters, selection, bulk actions, row menus, column toggle, pagination |
| Dropdowns | Menus, SelectMenu, Combobox, Date/Range pickers | Same API, opened as bottom sheets; sub-menus, checkbox and radio items |
| Overlays | Modal, Drawer, `confirm()`, `toast` | Modal, Sheet, `confirm()`, `toast` |
| Charts | recharts | Built on react-native-svg; tap a point for values |
| Excel | Shared writer in `@kiln/core` → download | Same writer → share sheet |
| PDF | jsPDF | Same layouts → platform print engine (expo-print) → share sheet |

Run the Expo app:

```bash
npm run mobile
```

Or in a browser (React Native Web):

```bash
npm run dev:mobile
```

In a native app, wrap the root once:

```tsx
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { KilnProvider } from '@kiln/native'
import { kilnExporter } from '@kiln/native/export'   // Excel/PDF (needs expo-file-system, expo-sharing, expo-print)

<SafeAreaProvider>
  <KilnProvider theme={theme} exporter={kilnExporter}>…</KilnProvider>
</SafeAreaProvider>
```

`navigationTheme(tokens)`, `screenOptions(tokens)` and `tabIcon('invoice')` style
expo-router / React Navigation from the same theme. Load custom fonts with
expo-font and pass their names in `theme.nativeFonts`.

## Quick start

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run dev:showcase
```

Create a new system from the starter:

```bash
npm run new-system -- hr-portal --name "HR Portal" --preset default --currency MWK
```

Then `npm install` and `npm run dev -w @systems/hr-portal`. Edit
`systems/hr-portal/src/system.config.ts` (name, theme, navigation) and replace
`src/data/mock.ts` with calls to your API.

## Customising a system

Everything visual comes from the system's theme. The pack itself carries no
brand colours: accents, icon tints, single-series charts and the page-header
gradient are all derived from `primary` unless the system sets them.

```ts
// system.config.ts
export const theme: KilnTheme = {
  ...presets.default,
  primary: '#0f766e',            // the only colour you must set
  secondary: '#f59e0b',          // optional brand accent
  sidebar: 'dark',               // light | dark | brand
  radius: 'lg',                  // none | sm | md | lg | xl | pill
  density: 'comfortable',        // or compact
  mode: 'system',                // light | dark | system
  font: '"Inter", sans-serif',
  icons: { style: 'duotone', stroke: 1.75, accent: 'tint' },
  chartPalette: ['#0f766e', '#7c3aed', '#ea580c'],   // optional, multi-series charts
}
```

Presets are starting points, not requirements: `default`, `pbm` (white sidebar,
gradient headers), `marketplace` (deep sidebar, pill controls), `midnight`, `ember`.
Users can also change the theme at runtime on the starter's Settings → Appearance
page; **Copy config** gives the snippet to paste back into `system.config.ts`.

## Icons

The pack ships its own icon set (~150 glyphs), grouped by role and module:
interface, status, **roles** (admin, manager, supervisor, staff, approver,
auditor, customer, supplier, technician, driver, doctor, nurse, teacher,
student, guest, receptionist, chef, waiter, housekeeper, pastor, elder, usher,
choir, visitor), HR, finance, procurement & stock, fleet, projects, health,
education, bookings & events, **hospitality** and **church**.

```tsx
<Icon name="payslip" />                       // anywhere
{ label: 'Payroll', href: '/payroll', icon: 'payslip' }   // nav config
<Button icon="download">Export</Button>
```

- Style per system: `icons.style` = `line` | `duotone` | `bold`, `icons.stroke`, and
  `icons.accent` = `tint` (soft tint of the icon's own colour) or `primary`.
- Add or redraw icons for one system:

```ts
registerIcons({
  tractor: { d: 'M…', accent: 'M…', category: 'Agriculture' },
  invoice: 'M…',   // override a built-in everywhere
})
```

Browse them all (search, click to copy the name) in the showcase.

## Export: Excel and PDF

`exceljs`, `jspdf` and `jspdf-autotable` load on demand, so they cost nothing
until someone exports. Install them in any system that exports.

- **Tables:** `<DataTable exportable={{ filename, title, subtitle }} />` adds an
  Export menu (Excel workbook / PDF document) that exports the filtered, sorted
  rows across all pages. Column `export: { format: 'money' | 'date' | …, total: true }`
  controls number formats and totals.
- **Any rows:** `exportExcel(rows, columns, opts)`, `exportPdf(rows, columns, opts)`,
  or `<ExportMenu rows columns options />`.
- **Charts:** `<ChartCard data columns exportOptions>` adds a Chart/Table toggle and export.
- **Documents:** `exportDocumentPdf({...})` builds a single-record PDF (invoice,
  LPO, gate pass, payslip, receipt) with header, line items, totals, notes,
  signature lines and an optional PAID / DRAFT stamp.

Excel files get a branded header row, frozen header, filters, number formats
and SUM totals. PDFs get the title block, branded table header, zebra rows,
totals row and page numbers.

## What's in the pack

| Area | Components |
|---|---|
| Layout | `AppShell` (sidebar, top bar, mobile drawer, notifications, user menu), `Sidebar`, `PageHeader`, `Page`, `FilterBar`, `AuthLayout` |
| Forms | `Field`, `FormGrid`, `FormSection`, `FormActions`, `Input`, `Textarea`, `Checkbox`, `RadioGroup`, `Switch`, `FileDrop`, `useForm` + `rules` |
| Dropdowns | `SelectMenu` (styled, no search, type-ahead, single or multi), `Combobox` (searchable, multi, add-new), `Select` (native), `DatePicker` (min/max, disabled days, month/year jumpers), `DateRangePicker` (quick presets, two-month calendar), `Menu` (actions, links, checkbox and radio items, nested sub-menus) |
| Overlays | `Modal`, `Drawer`, `confirm()`, `toast.*`, `Menu` |
| Data | `DataTable`, `Pagination`, `ExportMenu`, `DescriptionList`, `Timeline` |
| Analytics | `StatCard`, `StatGrid`, `ChartCard`, `AreaChart`, `LineChart`, `BarChart`, `DonutChart`, `Sparkline`, `BarList` |
| Basics | `Button`, `IconButton`, `ButtonGroup`, `Badge`, `StatusBadge` (+ `registerStatuses`), `Avatar`, `Card`, `Section`, `Tabs`, `Breadcrumbs`, `Steps`, `Alert`, `EmptyState`, `Progress`, `Skeleton`, `Tooltip`, `InfoTip` |

## Using the pack in other apps

It works in any **React web app**: the starter (Vite), Next.js, or a Laravel app using Inertia + React (like Newpbm).
On phones it works as a responsive web app; to ship it as an installable Android/iOS app, wrap the built system
with Capacitor or make it a PWA. It does not run inside React Native (no DOM/CSS there), and the components
cannot be used from Vue or Blade, though the precompiled CSS can be.


- **Tailwind v4 + React (Vite, Next):**
  `@import "tailwindcss"; @import "@kiln/ui/styles.css";`, then wrap the app in
  `<KilnProvider theme={…} linkComponent={YourRouterLink} currentPath={pathname}>`.
- **Tailwind v3 apps (e.g. a Laravel/Inertia app):** import the precompiled
  `@kiln/ui/standalone.css` instead (no preflight, so it sits beside existing styles).
  Inertia's `<Link href>` works directly as `linkComponent`.
- Build the pack for publishing with `npm run build:ui` (ESM bundle, types, CSS).

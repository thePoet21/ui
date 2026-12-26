# thePoet21 UI

A universal UI pack for admin systems and websites: the same theme, icons, components and
Excel/PDF export on the **web** (React + Tailwind v4 + Vite) and on **phones and
tablets** (React Native / Expo), plus ready starter apps for both. MIT licensed.

```bash
npm install @thepoet21/ui                 # web
npx expo install @thepoet21/native        # React Native / Expo
```

```
packages/core      @thepoet21/core   — platform-free: theme + presets, icon drawings + registry,
                                       statuses, formatters, useForm, dates, Excel writer, PDF layouts
packages/ui        @thepoet21/ui     — web components + website blocks (Tailwind v4)
packages/native    @thepoet21/native — React Native / Expo components (same names and props)
packages/blade2react  @thepoet21/blade2react — CLI: Laravel Blade views -> Inertia + React pages
apps/starter       web admin system (copy this per system)
apps/mobile        Expo app that reuses the web starter's config, data and helpers
apps/showcase      every web component and icon, live theme switching
apps/website       a complete demo website built from the site blocks, with a live Customize panel
scripts/           create-system.mjs — scaffolds systems/<name> from the starter
```

## Moving a Laravel app from Blade to React

The smart conversion pipeline checks for existing dependencies and skips redundant steps:

```bash
npm run deploy-and-convert -- /path/to/laravel-app --dry-run       # preview
npm run deploy-and-convert -- /path/to/laravel-app                 # convert
npm run deploy-and-convert -- /path/to/laravel-app --agent claude  # with AI
```

It writes Inertia + React pages and switches controllers and routes for pages that convert
completely. Most real pages need some hand work; see [packages/blade2react](packages/blade2react/README.md).

**New:** See [Deploy and Convert guide](docs/DEPLOY_AND_CONVERT.md) for a full workflow:
- Running conversions on live Laravel systems
- Testing incrementally
- Documenting learnings for future projects
- Using AI agents to auto-fix TODOs

Step-by-step instructions: [usage guide](docs/USAGE.md).

## Websites

`@thepoet21/ui` also ships general website blocks: not only for system landing pages, but for any
site (company, agency, NGO, school, church, hotel, shop, portfolio).

| Block | Ways to customize |
|---|---|
| `Navbar` | `solid`, `blur`, `transparent` (over hero), `floating`, `brand`; dropdowns and mega menus with icons; mobile menu; link alignment |
| `AnnouncementBar` | brand / dark / muted, link, dismiss |
| `Hero` | `centered`, `split` (+ `reverse`), `background` (image or gradient), `minimal`; eyebrow, actions, media, footnote, full height |
| `SiteSection` | `tone`: default, muted, brand, dark, gradient, image; padding; width; heading (eyebrow/title/description/action); left or centered |
| `FeatureGrid`, `FeatureRows` | cards, plain, icon-left, bordered; 1–4 columns; alternating media rows with bullets |
| `StatsBand`, `StepsSection` | plain, cards, divided; horizontal or vertical steps |
| `Testimonials` | grid, single (with arrows), swipeable row; star ratings |
| `PricingTable` | monthly/yearly switch, highlighted plan, badges, included/excluded features, any currency |
| `FAQ`, `CtaBand`, `Newsletter` | one or two columns; boxed or inline CTA; inline or stacked form |
| `TeamGrid`, `ContentCards`, `Gallery`, `LogoCloud` | cards/plain/horizontal; lightbox gallery; logo row, grid or marquee |
| `ContactSection` | contact details + validated form (or your own form/map) |
| `Footer` | `columns`, `simple`, `centered`; default, muted, dark or brand; socials, newsletter, legal links |
| `CookieBanner`, `BackToTop`, `SocialLinks`, `BrowserMockup`, `PhoneMockup`, `MediaPlaceholder`, `Highlight`, `Eyebrow`, `Container` | helpers |

Every block follows the theme (colours, fonts, corner radius, icon style), and blocks inside a
dark section switch their text, cards and buttons automatically. Combine presets, tones and
variants to get very different designs from the same pieces. Try it:

```bash
npm run dev:website
```

## Web and mobile from one config

`apps/starter/src/system.config.ts` imports only `@thepoet21/core`, so the web app and
the Expo app share the same theme, navigation, statuses and demo data
(`apps/mobile/src/shared.ts` re-exports them). Change the brand colour once and
both platforms follow.

| | Web (`@thepoet21/ui`) | Native (`@thepoet21/native`) |
|---|---|---|
| Theme | CSS variables from `PoetTheme` | Resolved colour tokens from the same `PoetTheme` |
| Icons | SVG, `<Icon name="payslip" />` | react-native-svg, same names, same `registerIcons()` |
| Tables | `DataTable` (table) | `DataTable` — cards on phones, table on tablets; search, sort, filters, selection, bulk actions, row menus, column toggle, pagination |
| Dropdowns | Menus, SelectMenu, Combobox, Date/Range pickers | Same API, opened as bottom sheets; sub-menus, checkbox and radio items |
| Overlays | Modal, Drawer, `confirm()`, `toast` | Modal, Sheet, `confirm()`, `toast` |
| Charts | recharts | Built on react-native-svg; tap a point for values |
| Excel | Shared writer in `@thepoet21/core` → download | Same writer → share sheet |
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
import { PoetProvider } from '@thepoet21/native'
import { poetExporter } from '@thepoet21/native/export'   // Excel/PDF (needs expo-file-system, expo-sharing, expo-print)

<SafeAreaProvider>
  <PoetProvider theme={theme} exporter={poetExporter}>…</PoetProvider>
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
brand colours: accents, icon tints, single-series charts and the solid page-header
banner are all derived from `primary` unless the system sets them.

```ts
// system.config.ts
export const theme: PoetTheme = {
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
  header: '#0b5e58',             // optional solid page-header colour (default: primary)
  // headerGradient: ['#0f766e', '#134e4a'],          // opt-in gradient instead of solid
}
```

Presets are starting points, not requirements:

| Preset | Look |
|---|---|
| `default` | Neutral indigo, light sidebar |
| `corporate` | White sidebar, ocean blue with an amber accent (business / ERP) |
| `forest` | Deep-green sidebar, lime accent, fully rounded controls |
| `midnight` | Dark-first console |
| `ember` | Warm brand-coloured sidebar |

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

It works in any **React web app**: the starter (Vite), Next.js, or a Laravel app using Inertia + React.
On phones it works as a responsive web app; to ship it as an installable Android/iOS app, wrap the built system
with Capacitor or make it a PWA. It does not run inside React Native (no DOM/CSS there), and the components
cannot be used from Vue or Blade, though the precompiled CSS can be.


- **Tailwind v4 + React (Vite, Next):**
  `@import "tailwindcss"; @import "@thepoet21/ui/styles.css";`, then wrap the app in
  `<PoetProvider theme={…} linkComponent={YourRouterLink} currentPath={pathname}>`.
- **Tailwind v3 apps (e.g. a Laravel/Inertia app):** import the precompiled
  `@thepoet21/ui/standalone.css` instead (no preflight, so it sits beside existing styles).
  Inertia's `<Link href>` works directly as `linkComponent`.
- Build the pack for publishing with `npm run build:ui` (ESM bundle, types, CSS).

## Publishing a new version (maintainer)

1. Bump `version` in `packages/core`, `packages/ui` and `packages/native` (keep them in step;
   also bump the `@thepoet21/core` dependency range in ui and native if needed).
2. Either publish from your machine:

   ```bash
   npm login
   npm run release
   ```

   or create a GitHub release (tag `v0.1.0` etc.). The `Publish to npm` workflow builds and
   publishes all three packages. It needs a repository secret `NPM_TOKEN`
   (npmjs.com → Access Tokens → Granular token with publish rights for `@thepoet21`).

CI (`.github/workflows/ci.yml`) type-checks and builds every push and pull request.

## License

MIT © thePoet21

# thePoet21 UI: usage guide

How to build admin systems, websites and mobile apps with the platform, and how to move a Laravel
Blade app to React.

- [Choose your path](#choose-your-path)
- [Setup](#setup)
- [Create an admin system](#create-an-admin-system)
- [Use the web components in your own app](#use-the-web-components-in-your-own-app)
- [Theming](#theming)
- [Everyday tasks](#everyday-tasks)
- [Build a website](#build-a-website)
- [Mobile apps](#mobile-apps)
- [Move a Laravel Blade app to React](#move-a-laravel-blade-app-to-react)
- [Releasing](#releasing)
- [Troubleshooting](#troubleshooting)

## Choose your path

| You want to | Use | Go to |
|---|---|---|
| Start a new admin system | The starter in this repo | [Create an admin system](#create-an-admin-system) |
| Add components to an existing React app | `@thepoet21/ui` | [Use the web components](#use-the-web-components-in-your-own-app) |
| Build a public website | The site blocks in `@thepoet21/ui` | [Build a website](#build-a-website) |
| Build a phone or tablet app | `@thepoet21/native` | [Mobile apps](#mobile-apps) |
| Convert Laravel Blade views | `@thepoet21/blade2react` | [Blade to React](#move-a-laravel-blade-app-to-react) |

## Setup

You need Node 22 (the version CI uses) and npm.

```bash
npm install
```

| Command | What it runs |
|---|---|
| `npm run dev` | The starter admin system |
| `npm run dev:showcase` | Every component and icon, with theme switching |
| `npm run dev:website` | The demo website |
| `npm run mobile` | The Expo app |
| `npm run dev:mobile` | The Expo app in a browser |
| `npm run typecheck` | Type checks |
| `npm test` | Tests |
| `npm run build` | Builds the packages and web apps |

## Create an admin system

```bash
npm run new-system -- hr-portal --name "HR Portal" --preset forest --currency MWK
npm install
npm run dev -w @systems/hr-portal
```

| Option | Values | Default |
|---|---|---|
| slug (required) | lowercase letters, digits, hyphens | |
| `--name` | display name | from the slug |
| `--preset` | `default`, `corporate`, `forest`, `midnight`, `ember` | `default` |
| `--currency` | currency code | `MWK` |
| `--port` | dev server port | Vite's default |

Then edit these in `systems/hr-portal/`:

1. `src/system.config.ts`: name, organisation, theme, navigation and statuses.
2. `src/data/mock.ts`: replace the demo data with calls to your API.
3. `src/lib/auth.tsx`: replace the demo sign-in with real authentication. Do this before going live.
4. `src/App.tsx`: add a route for each page.

A navigation entry:

```ts
{ title: 'People', items: [{ label: 'Payroll', href: '/payroll', icon: 'payslip', badge: 2 }] }
```

A new page:

```tsx
import { Button, Page, PageHeader } from '@thepoet21/ui'

export function PayrollPage() {
  return (
    <Page>
      <PageHeader icon="payslip" title="Payroll" subtitle="This month">
        <Button icon="plus">New run</Button>
      </PageHeader>
    </Page>
  )
}
```

```tsx
// src/App.tsx, inside the <Route element={<Shell />}> group
<Route path="payroll" element={<PayrollPage />} />
```

## Use the web components in your own app

```bash
npm install @thepoet21/ui
```

Optional: `recharts` for charts, `jspdf jspdf-autotable` for PDF export. Excel export is built in.

**Styles**, with Tailwind v4:

```css
@import "tailwindcss";
@import "@thepoet21/ui/styles.css";
```

With Tailwind v3 or no Tailwind, import `@thepoet21/ui/standalone.css` instead.

**Provider**, once at the root:

```tsx
import { PoetProvider, presets } from '@thepoet21/ui'

<PoetProvider theme={presets.default} linkComponent={RouterLink} currentPath={pathname} storageKey="my-app:theme">
  <App />
</PoetProvider>
```

| Prop | Purpose |
|---|---|
| `theme` | Colours, shape, fonts and icon style |
| `linkComponent` | Your router's link, taking `href`. Inertia's `Link` works as it is |
| `currentPath` | Highlights the active navigation item |
| `storageKey` | Remembers theme changes in the browser |

For React Router, which uses `to`, see `apps/starter/src/lib/RouterLink.tsx`.

**Layout:** `AppShell` gives the sidebar, top bar and user menu:

```tsx
<AppShell
  brand={{ name: 'HR Portal', href: '/' }}
  nav={nav}
  user={user}
  onSignOut={signOut}
  sidebarSearch
>
  {children}
</AppShell>
```

## Theming

Set the theme in one place. Only `primary` needs to be yours.

```ts
export const theme: PoetTheme = {
  ...presets.default,
  primary: '#0f766e',
  sidebar: 'dark',          // light | dark | brand
  radius: 'lg',             // none | sm | md | lg | xl | pill
  density: 'compact',       // or comfortable
  mode: 'system',           // light | dark | system
}
```

See the [README](../README.md#customising-a-system) for fonts, icons, chart colours and headers.

## Everyday tasks

### Tables

```tsx
const columns: Column<Invoice>[] = [
  { key: 'number', header: 'Invoice', sortable: true },
  { key: 'amount', header: 'Amount', align: 'right', cell: (r) => money(r.amount), export: { format: 'money', total: true } },
  { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
]

<DataTable
  data={invoices}
  columns={columns}
  rowKey={(r) => r.id}
  selectable
  rowActions={(r) => [{ label: 'Delete', icon: 'trash', danger: true, onSelect: () => remove(r) }]}
  exportable={{ filename: 'invoices', title: 'Invoices' }}
/>
```

`money` is your own formatter; the starter's is in `apps/starter/src/lib/money.ts`.

### Forms

```tsx
const form = useForm(
  { name: '', email: '' },
  { name: rules.required(), email: [rules.required(), rules.email()] },
)

<form onSubmit={form.handleSubmit(async (values) => save(values))} noValidate>
  <Field label="Name" required error={form.errors.name}>
    <Input {...form.bind('name')} />
  </Field>
  <Field label="Email" required error={form.errors.email}>
    <Input type="email" {...form.bind('email')} />
  </Field>
  <Button type="submit" loading={form.submitting}>Save</Button>
</form>
```

Rules: `required`, `email`, `min`, `max`, `minLength`, `pattern`. Show server errors (such as a
Laravel 422 response) with `form.setErrors(errors)`. Always validate on the server too.

### Messages and confirmations

```ts
toast.success('Saved')

const ok = await confirm({ tone: 'danger', title: 'Delete invoice?', message: 'This cannot be undone.' })
if (ok) remove()
```

### Export

```ts
const columns: ExportColumn<Staff>[] = [
  { header: 'Name', value: (r) => r.name },
  { header: 'Salary', value: (r) => r.salary, format: 'money', total: true },
]

exportExcel(rows, columns, { filename: 'staff', title: 'Staff list' })
exportPdf(rows, columns, { filename: 'staff', title: 'Staff list' })
```

For a single record such as an invoice or payslip, use `exportDocumentPdf({...})`.

### Statuses and icons

```ts
registerStatuses({ partially_paid: { tone: 'info', label: 'Part paid' } })
registerIcons({ tractor: { d: 'M…', category: 'Agriculture' } })
```

Browse icon names in the showcase.

## Build a website

The same package has blocks for public sites: `Navbar`, `Hero`, `SiteSection`, `FeatureGrid`,
`PricingTable`, `Testimonials`, `FAQ`, `ContactSection`, `Footer` and more.

```tsx
<PoetProvider theme={theme}>
  <Navbar brand="Acme" variant="blur" links={[{ label: 'About', href: '/about' }]} />
  <Hero
    variant="split"
    title="Work made simple"
    description="One system for your whole team."
    actions={<Button>Get started</Button>}
    media={<img src="/screen.png" alt="Product screen" />}
  />
</PoetProvider>
```

Run `npm run dev:website`, try the Customize panel, and copy from `apps/website/src/Site.tsx`.
The [README](../README.md#websites) lists every block and its variants.

## Mobile apps

```bash
npx expo install @thepoet21/native react-native-svg react-native-safe-area-context
npx expo install expo-file-system expo-sharing expo-print   # only for export
```

```tsx
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { PoetProvider, presets } from '@thepoet21/native'
import { poetExporter } from '@thepoet21/native/export'

<SafeAreaProvider>
  <PoetProvider theme={presets.default} exporter={poetExporter}>
    <App />
  </PoetProvider>
</SafeAreaProvider>
```

Components have the same names as on the web; dropdowns open as bottom sheets. To share one
config between web and mobile, import only from `@thepoet21/core` in the shared file, as
`apps/mobile/src/shared.ts` does.

## Move a Laravel Blade app to React

The converter writes Inertia + React pages and points controllers and routes at them. Expect hand
work: in trial runs on real apps, most views were not fully converted automatically.

### 1. Prepare the Laravel app

```bash
git checkout -b react-migration        # start from a clean, committed tree
composer require inertiajs/inertia-laravel tightenco/ziggy
php artisan inertia:middleware
npm install @inertiajs/react react react-dom ziggy-js
npm install -D @vitejs/plugin-react
```

Then follow [Inertia's setup](https://inertiajs.com/client-side-setup): register the middleware,
create `resources/views/app.blade.php` (add `@routes` for Ziggy) and `resources/js/app.jsx`, and
add the React plugin to `vite.config.js`. The converted files import from `@/`, which must point
to `resources/js`. Commit.

### 2. Preview, then convert one folder

Run these from this repo:

```bash
npm run blade2react -- /path/to/app                              # dry run
npm run blade2react -- /path/to/app --only admin.users --write
```

You get pages in `resources/js/Pages`, layouts in `Layouts`, a `resources/js/blade.jsx` helper file
and `blade2react-report.md`. Copy the report's `share()` snippet into `HandleInertiaRequests`.
Blade files are not deleted.

### 3. Finish the TODOs

Controllers and routes switch only when a page, its layout and its partials have no
`TODO(blade2react)` left. So fix layouts first.

**By hand:** edit the file, remove each TODO once that item works, commit, and run the converter again.

**With a coding agent:**

```bash
npm run blade2react -- /path/to/app --only admin.users --write --agent claude --limit 3
```

| Agent | Tried with this tool |
|---|---|
| `claude`, `copilot` | Yes, on a small sample page |
| `codex`, `grok` | No |

Install and sign in to the agent's CLI first. The agent sends your source code to its provider and
uses your plan or credits. For other agents, `--tasks` writes one instruction file per page into
`blade2react-tasks/`.

### 4. Check each switched page

- Review the diff.
- Run `npm run build`, then open the page and test its forms, buttons and permissions.
- Anything a controller passes to a page is visible in the browser: hide sensitive fields.
- Eager load every relation the page reads.

All options are in the [converter's README](../packages/blade2react/README.md).

## Releasing

Keep package versions in step, then create a GitHub release. The publish workflow needs the
`NPM_TOKEN` repository secret. Details are in the [README](../README.md#publishing-a-new-version-maintainer).

## Troubleshooting

| Problem | Fix |
|---|---|
| "Poet components must be rendered inside `<PoetProvider>`" | Wrap the app in `PoetProvider` |
| Components have no styling | Import `styles.css` (Tailwind v4) or `standalone.css` |
| Links reload the whole page | Pass `linkComponent` |
| PDF export fails | Install `jspdf` and `jspdf-autotable` |
| Converter: "uncommitted changes" | Commit or stash first |
| Converter: a page was not switched | It, or something it imports, still has a `TODO(blade2react)` |
| `route is not defined` or an unknown route in React | Install Ziggy and add `@routes` to `app.blade.php` |

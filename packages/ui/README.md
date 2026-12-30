# @thepoet21/ui

React + Tailwind v4 components for admin systems and websites: app shell, sidebar, forms, dropdowns,
date pickers, data tables, modals, drawers, toasts, charts, Excel/PDF export, and website blocks
(navbar, hero, sections, pricing, FAQ, footer and more). Every colour comes from your theme.

```bash
npm install @thepoet21/ui
```

```css
/* your CSS entry (Tailwind v4) */
@import "tailwindcss";
@import "@thepoet21/ui/styles.css";
```

```tsx
import { PoetProvider, Button, DataTable, presets } from '@thepoet21/ui'

<PoetProvider theme={{ ...presets.default, primary: '#0f766e' }}>
  <Button icon="download">Export</Button>
</PoetProvider>
```

Tailwind v3 or no Tailwind? Import `@thepoet21/ui/standalone.css` instead.
Optional peers: `recharts` (charts), `jspdf` + `jspdf-autotable` (PDF export).

`npx poet-check http://localhost:5173` checks a running page for contrast, overflow, labels, touch targets and
script errors. The rules behind it are in [DESIGN-RULES.md](https://github.com/thePoet21/ui/blob/main/packages/ui/DESIGN-RULES.md).

Docs, demos and the React Native kit: https://github.com/thePoet21/ui

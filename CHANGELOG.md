# Changelog

`@thepoet21/core`, `@thepoet21/ui` and `@thepoet21/native` are released together under one version.

## Unreleased

### Added

- `DESIGN-RULES.md`: the design rules to follow when building with the pack.
- `poet-check`: a command that opens pages in Chrome or Edge at desktop and phone size and checks contrast, sideways
  scrolling, names for screen readers, touch targets, images, script errors and a click-through flow. Needs Node 22+.
- `poet-check --seo`: checks the rules in `SEO-RULES.md` that can be measured on a built or live website.
- `SEO-RULES.md`: what a public website needs so that search engines can read, list and show it properly.

## 0.2.0

### Breaking

- Presets renamed: `presets.pbm` is now `presets.corporate`, and `presets.marketplace` is now `presets.forest`.

### Changed

- Page headers and the sign-in side panel are a solid colour (the theme's `primary`) instead of a gradient,
  and the page header no longer has a circle pattern. Set `theme.headerGradient` to get a gradient back.

### Added

- `theme.header`: a solid page-header colour other than `primary`.
- `Progress` has a name for screen readers: its `label`, or `aria-label` (web) / `accessibilityLabel` (native).

## 0.1.0

First release.

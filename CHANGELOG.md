# Changelog

`@thepoet21/core`, `@thepoet21/ui` and `@thepoet21/native` are released together under one version.

## Unreleased

### Added

- `@thepoet21/blade2react`: a CLI that converts Laravel Blade views to Inertia + React pages and
  updates controllers and routes. `--agent claude|copilot|codex|grok` has a coding agent finish
  what it cannot translate.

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

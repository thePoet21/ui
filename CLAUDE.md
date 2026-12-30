# Working in this repo

- Before designing or changing any screen, read `packages/ui/DESIGN-RULES.md` and follow it. The client's own instructions come first.
- For a public website, also read `packages/ui/SEO-RULES.md` and follow it.
- Use the pack's components and icons before writing new ones. Colours come from the theme, not from fixed values.
- When a screen is done, start its dev server and run `npm run check -- <url> --style --shots shots`. Fix the errors, then look at the screenshots.
- `core`, `ui` and `native` share one version. This repo is public, so keep client names and data out of it.

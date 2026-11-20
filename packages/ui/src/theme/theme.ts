/**
 * Web side of the theme: turns the shared KilnTheme (from @kiln/core) into
 * CSS variables. Types and presets live in the core so native uses the same.
 */
import { RADIUS, readableOn, type KilnTheme } from '@kiln/core'

export {
  presets,
  readableOn,
  mix,
  alpha,
  resolveTokens,
  RADIUS,
  type KilnTheme,
  type KilnTokens,
  type IconTheme,
  type NativeFonts,
  type ColorMode,
  type SidebarStyle,
  type RadiusScale,
  type Density,
  type PresetName,
} from '@kiln/core'

const px = (n: number) => `${n}px`

/** Converts a theme into the CSS variables it implies. */
export function themeToVars(theme: KilnTheme, isDark: boolean): Record<string, string> {
  const v: Record<string, string> = {}
  v['--kiln-primary'] = theme.primary
  v['--kiln-primary-fg'] = theme.primaryFg ?? readableOn(theme.primary)
  if (theme.secondary) {
    v['--kiln-secondary'] = theme.secondary
    v['--kiln-secondary-fg'] = theme.secondaryFg ?? readableOn(theme.secondary)
  }
  const r = RADIUS[theme.radius ?? 'md']
  v['--kiln-radius'] = px(r.ctl)
  // Panels, tiles, menus and multi-line fields never go fully round.
  v['--kiln-radius-box'] = px(r.box)
  v['--kiln-radius-card'] = px(r.card)
  if (theme.font) v['--kiln-font'] = theme.font
  if (theme.fontDisplay) v['--kiln-font-display'] = theme.fontDisplay
  if (theme.headerGradient) {
    v['--kiln-header-from'] = theme.headerGradient[0]
    v['--kiln-header-to'] = theme.headerGradient[1]
  }
  if (theme.icons?.stroke) v['--kiln-icon-stroke'] = String(theme.icons.stroke)
  if (theme.icons?.accent === 'primary') {
    v['--kiln-icon-accent'] = 'var(--kiln-primary)'
    v['--kiln-icon-accent-opacity'] = '0.3'
  }
  theme.chartPalette?.slice(0, 8).forEach((col, i) => (v[`--kiln-viz-${i + 1}`] = col))
  if (theme.canvas && !isDark) v['--kiln-canvas'] = theme.canvas
  const sc = theme.sidebarColors
  if (sc) {
    const map: Record<string, string | undefined> = {
      '--kiln-sidebar-bg': sc.bg,
      '--kiln-sidebar-fg': sc.fg,
      '--kiln-sidebar-strong': sc.strong,
      '--kiln-sidebar-hover': sc.hover,
      '--kiln-sidebar-active-bg': sc.activeBg,
      '--kiln-sidebar-active-fg': sc.activeFg,
      '--kiln-sidebar-section': sc.section,
      '--kiln-sidebar-line': sc.line,
    }
    for (const [k, val] of Object.entries(map)) if (val) v[k] = val
  }
  return { ...v, ...theme.vars }
}

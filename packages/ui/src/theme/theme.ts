/**
 * Web side of the theme: turns the shared PoetTheme (from @thepoet21/core) into
 * CSS variables. Types and presets live in the core so native uses the same.
 */
import { RADIUS, readableOn, type PoetTheme } from '@thepoet21/core'

export {
  presets,
  readableOn,
  mix,
  alpha,
  resolveTokens,
  RADIUS,
  type PoetTheme,
  type PoetTokens,
  type IconTheme,
  type NativeFonts,
  type ColorMode,
  type SidebarStyle,
  type RadiusScale,
  type Density,
  type PresetName,
} from '@thepoet21/core'

const px = (n: number) => `${n}px`

/** Converts a theme into the CSS variables it implies. */
export function themeToVars(theme: PoetTheme, isDark: boolean): Record<string, string> {
  const v: Record<string, string> = {}
  v['--poet-primary'] = theme.primary
  v['--poet-primary-fg'] = theme.primaryFg ?? readableOn(theme.primary)
  if (theme.secondary) {
    v['--poet-secondary'] = theme.secondary
    v['--poet-secondary-fg'] = theme.secondaryFg ?? readableOn(theme.secondary)
  }
  const r = RADIUS[theme.radius ?? 'md']
  v['--poet-radius'] = px(r.ctl)
  // Panels, tiles, menus and multi-line fields never go fully round.
  v['--poet-radius-box'] = px(r.box)
  v['--poet-radius-card'] = px(r.card)
  if (theme.font) v['--poet-font'] = theme.font
  if (theme.fontDisplay) v['--poet-font-display'] = theme.fontDisplay
  if (theme.headerGradient) {
    v['--poet-header-from'] = theme.headerGradient[0]
    v['--poet-header-to'] = theme.headerGradient[1]
  } else if (theme.header) {
    v['--poet-header-from'] = theme.header
    v['--poet-header-to'] = theme.header
  }
  if (theme.icons?.stroke) v['--poet-icon-stroke'] = String(theme.icons.stroke)
  if (theme.icons?.accent === 'primary') {
    v['--poet-icon-accent'] = 'var(--poet-primary)'
    v['--poet-icon-accent-opacity'] = '0.3'
  }
  theme.chartPalette?.slice(0, 8).forEach((col, i) => (v[`--poet-viz-${i + 1}`] = col))
  if (theme.canvas && !isDark) v['--poet-canvas'] = theme.canvas
  const sc = theme.sidebarColors
  if (sc) {
    const map: Record<string, string | undefined> = {
      '--poet-sidebar-bg': sc.bg,
      '--poet-sidebar-fg': sc.fg,
      '--poet-sidebar-strong': sc.strong,
      '--poet-sidebar-hover': sc.hover,
      '--poet-sidebar-active-bg': sc.activeBg,
      '--poet-sidebar-active-fg': sc.activeFg,
      '--poet-sidebar-section': sc.section,
      '--poet-sidebar-line': sc.line,
    }
    for (const [k, val] of Object.entries(map)) if (val) v[k] = val
  }
  return { ...v, ...theme.vars }
}

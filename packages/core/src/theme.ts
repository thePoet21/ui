/**
 * Theme model shared by web (@kiln/ui → CSS variables) and native
 * (@kiln/native → resolved colour tokens). A system writes one KilnTheme in
 * its config and both platforms follow it.
 */

export type ColorMode = 'light' | 'dark' | 'system'
export type SidebarStyle = 'light' | 'dark' | 'brand'
export type RadiusScale = 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'pill'
export type Density = 'comfortable' | 'compact'

export interface IconTheme {
  /** line = outline only; duotone = outline + tinted fill (default); bold = heavier outline. */
  style?: 'line' | 'duotone' | 'bold'
  /** Outline weight, 1–3 (default 1.75; bold defaults to 2.25). */
  stroke?: number
  /** Two-tone fill: a soft tint of the icon's own colour (default) or the system's primary. Never a fixed hue. */
  accent?: 'tint' | 'primary'
}

/** Font family names registered in a native app (e.g. with expo-font). */
export interface NativeFonts {
  regular?: string
  medium?: string
  semibold?: string
  bold?: string
  /** Headings, stat values, titles. Falls back to `semibold`/`bold`. */
  display?: string
}

/**
 * Everything a system customises. Only `primary` is required; the rest falls back
 * to sensible defaults derived from it.
 */
export interface KilnTheme {
  /** Display name (used by theme pickers). */
  name?: string
  primary: string
  /** Text colour on primary. Computed for contrast when omitted. */
  primaryFg?: string
  /** Optional brand accent. Defaults to a light tone of primary. */
  secondary?: string
  secondaryFg?: string
  /** Sidebar / drawer look: light, dark or brand (tinted primary). */
  sidebar?: SidebarStyle
  /** Fine-tune sidebar colours beyond the preset style. */
  sidebarColors?: Partial<{ bg: string; fg: string; strong: string; hover: string; activeBg: string; activeFg: string; section: string; line: string }>
  /** Page-header banner gradient [from, to]. Defaults to primary → darker primary. */
  headerGradient?: [string, string]
  radius?: RadiusScale
  density?: Density
  mode?: ColorMode
  /** Web: body font stack (load the web font yourself). */
  font?: string
  /** Web: heading font stack. */
  fontDisplay?: string
  /** Native: font family names you loaded (expo-font). System font when omitted. */
  nativeFonts?: NativeFonts
  /** Light-mode page background. */
  canvas?: string
  /** Colours for multi-series charts, in order (up to 8). Single-series charts use primary. */
  chartPalette?: string[]
  /** Icon look for the whole system. */
  icons?: IconTheme
  /** Web only: raw CSS variable overrides. */
  vars?: Record<string, string>
}

/** Corner radii in px: [controls, cards, boxes (menus, tiles, multi-line fields)]. */
export const RADIUS: Record<RadiusScale, { ctl: number; card: number; box: number }> = {
  none: { ctl: 0, card: 4, box: 0 },
  sm: { ctl: 6, card: 10, box: 6 },
  md: { ctl: 8, card: 16, box: 8 },
  lg: { ctl: 12, card: 20, box: 12 },
  xl: { ctl: 14, card: 24, box: 14 },
  pill: { ctl: 999, card: 24, box: 14 },
}

/* ------------------------------------------------------------------ */
/* Colour helpers (no CSS required — React Native needs real values).   */

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i
function parse(hex: string): [number, number, number] | null {
  const m = hex.trim().match(HEX)
  if (!m) return null
  let h = m[1]
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}
const toHex = (rgb: number[]) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
const lin = (c: number) => {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
const delin = (l: number) => 255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055)

/** Mixes `a` toward `b` (amount 0 → a, 1 → b), in linear light. */
export function mix(a: string, b: string, amount: number) {
  const A = parse(a)
  const B = parse(b)
  if (!A || !B) return a
  return toHex(A.map((v, i) => delin(lin(v) * (1 - amount) + lin(B[i]) * amount)))
}

/** Adds alpha to a hex colour → rgba() string. */
export function alpha(hex: string, a: number) {
  const c = parse(hex)
  return c ? `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})` : hex
}

/** Picks near-black or white text for a background, by WCAG relative luminance. */
export function readableOn(hex: string, dark = '#0b0f17', light = '#ffffff') {
  const c = parse(hex)
  if (!c) return light
  const [r, g, b] = c.map(lin)
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.06 ? light : dark
}

/* ------------------------------------------------------------------ */
/* Resolved tokens: every colour/size a component needs, as real values. */

export interface KilnTokens {
  dark: boolean
  color: {
    primary: string
    primaryFg: string
    primaryStrong: string
    primaryInk: string
    primarySoft: string
    secondary: string
    secondaryFg: string
    canvas: string
    surface: string
    subtle: string
    line: string
    fg: string
    muted: string
    success: string
    successInk: string
    warning: string
    warningInk: string
    danger: string
    dangerInk: string
    info: string
    infoInk: string
    headerFrom: string
    headerTo: string
    overlay: string
    sidebar: { bg: string; fg: string; strong: string; hover: string; activeBg: string; activeFg: string; section: string; line: string }
  }
  radius: { ctl: number; card: number; box: number }
  density: Density
  icons: { style: 'line' | 'duotone' | 'bold'; stroke: number; accent: string; accentOpacity: number }
  viz: { series: string[]; grid: string; axis: string }
  fonts: NativeFonts
}

const LIGHT = {
  canvas: '#f5f6f8', surface: '#ffffff', subtle: '#f3f4f6', line: '#e5e7eb', fg: '#111827', muted: '#6b7280',
  successInk: '#166534', warningInk: '#92400e', dangerInk: '#991b1b', infoInk: '#075985',
  viz: ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'], grid: '#e5e7eb', axis: '#6b7280',
}
const DARK = {
  canvas: '#0b0f17', surface: '#121826', subtle: '#1a2233', line: '#263042', fg: '#e6e9ef', muted: '#94a3b8',
  successInk: '#6ee7a0', warningInk: '#fcd34d', dangerInk: '#fca5a5', infoInk: '#7dd3fc',
  viz: ['#3987e5', '#d95926', '#199e70', '#c98500', '#d55181', '#008300', '#9085e9', '#e66767'], grid: '#263042', axis: '#94a3b8',
}

/** Turns a theme into concrete tokens for one colour mode. Used by @kiln/native. */
export function resolveTokens(theme: KilnTheme, dark: boolean): KilnTokens {
  const base = dark ? DARK : LIGHT
  const p = theme.primary
  const secondary = theme.secondary ?? mix(p, '#ffffff', 0.78)
  const surface = base.surface
  const style = theme.icons?.style ?? 'duotone'

  const sidebarStyle = theme.sidebar ?? 'light'
  const sidebar =
    sidebarStyle === 'dark'
      ? { bg: '#0f172a', fg: 'rgba(255,255,255,0.72)', strong: '#ffffff', hover: 'rgba(255,255,255,0.08)', activeBg: secondary, activeFg: theme.secondaryFg ?? readableOn(secondary), section: 'rgba(255,255,255,0.45)', line: 'rgba(255,255,255,0.1)' }
      : sidebarStyle === 'brand'
        ? { bg: mix(p, '#000000', 0.18), fg: 'rgba(255,255,255,0.75)', strong: '#ffffff', hover: 'rgba(255,255,255,0.1)', activeBg: 'rgba(255,255,255,0.95)', activeFg: mix(p, '#000000', 0.2), section: 'rgba(255,255,255,0.5)', line: 'rgba(255,255,255,0.12)' }
        : { bg: surface, fg: base.muted, strong: base.fg, hover: base.subtle, activeBg: p, activeFg: theme.primaryFg ?? readableOn(p), section: mix(p, base.fg, 0.25), line: base.line }

  const series = [...base.viz]
  theme.chartPalette?.slice(0, 8).forEach((c, i) => (series[i] = c))

  return {
    dark,
    color: {
      primary: p,
      primaryFg: theme.primaryFg ?? readableOn(p),
      primaryStrong: mix(p, '#000000', 0.18),
      primaryInk: dark ? mix(p, '#ffffff', 0.38) : p,
      primarySoft: dark ? alpha(p, 0.18) : mix(p, '#ffffff', 0.9),
      secondary,
      secondaryFg: theme.secondaryFg ?? (theme.secondary ? readableOn(secondary) : mix(p, '#000000', 0.25)),
      canvas: !dark && theme.canvas ? theme.canvas : base.canvas,
      surface,
      subtle: base.subtle,
      line: base.line,
      fg: base.fg,
      muted: base.muted,
      success: '#16a34a',
      successInk: base.successInk,
      warning: '#d97706',
      warningInk: base.warningInk,
      danger: '#dc2626',
      dangerInk: base.dangerInk,
      info: '#0284c7',
      infoInk: base.infoInk,
      headerFrom: theme.headerGradient?.[0] ?? p,
      headerTo: theme.headerGradient?.[1] ?? mix(p, '#000000', 0.38),
      overlay: 'rgba(0,0,0,0.45)',
      sidebar: { ...sidebar, ...theme.sidebarColors },
    },
    radius: RADIUS[theme.radius ?? 'md'],
    density: theme.density ?? 'comfortable',
    icons: {
      style,
      stroke: theme.icons?.stroke ?? (style === 'bold' ? 2.25 : 1.75),
      accent: theme.icons?.accent === 'primary' ? p : 'currentColor',
      accentOpacity: theme.icons?.accent === 'primary' ? 0.3 : 0.2,
    },
    viz: { series, grid: base.grid, axis: base.axis },
    fonts: theme.nativeFonts ?? {},
  }
}

/** Ready-made looks. Spread one and override: `{ ...presets.default, primary: '#0f766e' }`. */
export const presets = {
  /** Neutral indigo default. */
  default: {
    name: 'Default',
    primary: '#4f46e5',
    sidebar: 'light',
    radius: 'md',
    font: '"Inter", ui-sans-serif, system-ui, sans-serif',
  },
  /** Corporate ERP look (Newpbm): white sidebar, solid blue active item, blue gradient headers, orange accent. */
  pbm: {
    name: 'PBM Corporate',
    primary: '#1782ae',
    secondary: '#ffa630',
    sidebar: 'light',
    radius: 'md',
    font: '"Open Sans", ui-sans-serif, system-ui, sans-serif',
    headerGradient: ['#1782ae', '#126891'],
    canvas: '#f3f8fb',
    icons: { style: 'duotone' },
  },
  /** Marketplace look (YEFFA/AGRA): deep-green sidebar, lime active pill, rounded cards, Poppins headings. */
  marketplace: {
    name: 'Marketplace',
    primary: '#008550',
    secondary: '#e4e428',
    secondaryFg: '#052a1a',
    sidebar: 'dark',
    sidebarColors: { bg: '#0a4a2e' },
    radius: 'pill',
    font: '"Manrope", ui-sans-serif, system-ui, sans-serif',
    fontDisplay: '"Poppins", "Manrope", ui-sans-serif, sans-serif',
    headerGradient: ['#008550', '#0a4a2e'],
    canvas: '#f6f8f3',
    icons: { style: 'duotone', stroke: 1.9 },
  },
  /** Dark-first operations console. */
  midnight: {
    name: 'Midnight',
    primary: '#6366f1',
    secondary: '#22d3ee',
    sidebar: 'dark',
    radius: 'lg',
    mode: 'dark',
    icons: { style: 'line', stroke: 1.6 },
    font: '"Inter", ui-sans-serif, system-ui, sans-serif',
  },
  /** Warm brand-tinted sidebar. */
  ember: {
    name: 'Ember',
    primary: '#c2410c',
    secondary: '#facc15',
    sidebar: 'brand',
    radius: 'lg',
    icons: { style: 'bold' },
    font: '"Inter", ui-sans-serif, system-ui, sans-serif',
    canvas: '#faf7f5',
  },
} satisfies Record<string, KilnTheme>

export type PresetName = keyof typeof presets

/* ------------------------------------------------------------------ */
/* Navigation config shared by the web sidebar and native nav lists.    */

export interface NavConfigItem {
  label: string
  /** Route path (web URL / expo-router path). */
  href: string
  /** Icon name from the Kiln set. */
  icon?: string
  badge?: number | string
  /** Only active on an exact path match. */
  exact?: boolean
  children?: NavConfigItem[]
  hidden?: boolean
}
export interface NavConfigGroup {
  title?: string
  items: NavConfigItem[]
}

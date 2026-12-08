/**
 * Icon registry shared by web and native. Register custom or redrawn icons
 * once (e.g. in system config) and both platforms render them.
 */
import { glyphs, type Glyph, type IconCategory, type PoetIconName } from './glyphs'

/** A built-in name, or any name a system registered. */
export type IconName = PoetIconName | (string & {})

export type CustomGlyph = string | (Omit<Glyph, 'category'> & { category?: IconCategory | (string & {}) })

type Entry = Omit<Glyph, 'category'> & { category: string }

const registry: Record<string, Entry> = { ...glyphs }
let version = 0
const listeners = new Set<() => void>()

/**
 * Add or override icons for your system. A plain string is an outline path on the 24×24 grid.
 *
 *   registerIcons({
 *     tractor: { d: 'M…', accent: 'M…', category: 'Agriculture' },
 *     invoice: 'M…',            // redraw a built-in
 *   })
 */
export function registerIcons(map: Record<string, CustomGlyph>) {
  for (const [name, g] of Object.entries(map)) registry[name] = typeof g === 'string' ? { d: g, category: 'Custom' } : { category: 'Custom', ...g }
  version++
  listeners.forEach((l) => l())
}

export const hasIcon = (name: string) => name in registry
export const getGlyph = (name: string): Entry | undefined => registry[name]

/** All registered icons (for galleries and pickers). */
export function listIcons() {
  return Object.entries(registry).map(([name, g]) => ({ name, category: g.category, tags: g.tags ?? '' }))
}

/** For useSyncExternalStore: re-render icons after registerIcons(). */
export const iconStore = {
  subscribe: (l: () => void) => {
    listeners.add(l)
    return () => {
      listeners.delete(l)
    }
  },
  getVersion: () => version,
}

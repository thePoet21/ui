import { createContext, useContext } from 'react'
import type { TextStyle } from 'react-native'
import { presets, resolveTokens, type PoetTheme, type PoetTokens, type ExportColumn, type ExportOptions, type DocumentPdfOptions } from '@thepoet21/core'

/**
 * Export engine plugged in by the app (from '@thepoet21/native/export'), so the kit
 * itself never hard-depends on expo-print / expo-sharing / expo-file-system.
 */
export interface PoetExporter {
  excel: <T>(rows: T[], columns: ExportColumn<T>[], opts: ExportOptions) => Promise<void>
  pdf: <T>(rows: T[], columns: ExportColumn<T>[], opts: ExportOptions) => Promise<void>
  document: <T>(o: DocumentPdfOptions<T>) => Promise<void>
}

export interface PoetContextValue {
  theme: PoetTheme
  setTheme: (next: PoetTheme | ((t: PoetTheme) => PoetTheme)) => void
  tokens: PoetTokens
  isDark: boolean
  exporter?: PoetExporter
}

export const PoetContext = createContext<PoetContextValue | null>(null)

const FALLBACK: PoetContextValue = {
  theme: presets.default,
  setTheme: () => {},
  tokens: resolveTokens(presets.default, false),
  isDark: false,
}

/** Theme + tokens. Works without a provider (falls back to the default theme). */
export function usePoet() {
  return useContext(PoetContext) ?? FALLBACK
}

/** Shorthand for the resolved tokens. */
export const useTokens = () => usePoet().tokens

/* ------------------------------------------------------------------ */
/* Typography + sizing helpers                                          */

export type Weight = 'regular' | 'medium' | 'semibold' | 'bold' | 'display'
const WEIGHT: Record<Weight, TextStyle['fontWeight']> = { regular: '400', medium: '500', semibold: '600', bold: '700', display: '700' }

/** Font style for a weight: uses the system's loaded fonts when set, otherwise system font + weight. */
export function font(t: PoetTokens, weight: Weight = 'regular'): TextStyle {
  const f = t.fonts
  const family = weight === 'display' ? (f.display ?? f.bold ?? f.semibold) : f[weight]
  return family ? { fontFamily: family } : { fontWeight: WEIGHT[weight] }
}

/** Control height in px (touch-friendly; compact density is shorter). */
export const controlHeight = (t: PoetTokens) => (t.density === 'compact' ? 40 : 46)

/** Soft elevation that works on iOS, Android and web (RN boxShadow). */
export const shadow = (level: 1 | 2 | 3, dark: boolean) =>
  ({
    1: { boxShadow: dark ? '0 1px 2px rgba(0,0,0,0.5)' : '0 1px 2px rgba(17,24,39,0.06)' },
    2: { boxShadow: dark ? '0 6px 16px rgba(0,0,0,0.5)' : '0 6px 16px rgba(17,24,39,0.10)' },
    3: { boxShadow: dark ? '0 16px 40px rgba(0,0,0,0.6)' : '0 16px 40px rgba(17,24,39,0.18)' },
  })[level] as object

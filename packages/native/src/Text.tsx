import type { ReactNode } from 'react'
import { Text as RNText, type TextProps, type TextStyle } from 'react-native'
import { font, usePoet, type Weight } from './theme'

export type TextVariant = 'display' | 'title' | 'heading' | 'body' | 'label' | 'caption' | 'overline'
export type TextTone = 'default' | 'muted' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'onPrimary' | 'inverse'

const SIZES: Record<TextVariant, { size: number; line: number; weight: Weight; tracking?: number; upper?: boolean }> = {
  display: { size: 28, line: 34, weight: 'display', tracking: -0.4 },
  title: { size: 22, line: 28, weight: 'display', tracking: -0.2 },
  heading: { size: 16, line: 22, weight: 'semibold' },
  body: { size: 15, line: 21, weight: 'regular' },
  label: { size: 14, line: 19, weight: 'medium' },
  caption: { size: 12.5, line: 17, weight: 'regular' },
  overline: { size: 11, line: 14, weight: 'semibold', tracking: 0.8, upper: true },
}

export interface KTextProps extends TextProps {
  variant?: TextVariant
  tone?: TextTone
  weight?: Weight
  align?: TextStyle['textAlign']
  /** Tabular digits for numbers that line up. */
  numeric?: boolean
  children?: ReactNode
}

/** Themed text. Named `Text` so screens read like the web kit. */
export function Text({ variant = 'body', tone = 'default', weight, align, numeric, style, children, ...rest }: KTextProps) {
  const { tokens: t } = usePoet()
  const v = SIZES[variant]
  const color = {
    default: t.color.fg,
    muted: t.color.muted,
    primary: t.color.primaryInk,
    success: t.color.successInk,
    warning: t.color.warningInk,
    danger: t.color.dangerInk,
    info: t.color.infoInk,
    onPrimary: t.color.primaryFg,
    inverse: t.color.canvas,
  }[tone]
  return (
    <RNText
      style={[
        { color, fontSize: v.size, lineHeight: v.line, letterSpacing: v.tracking, textTransform: v.upper ? 'uppercase' : undefined, textAlign: align },
        font(t, weight ?? v.weight),
        numeric && { fontVariant: ['tabular-nums'] },
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  )
}

import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Teach tailwind-merge the pack's custom tokens so `cn('text-muted', 'text-sm')`
// keeps both (colour vs size) and `cn('rounded-ctl', 'rounded-full')` keeps the last.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        'primary', 'primary-fg', 'primary-ink', 'primary-strong', 'secondary', 'secondary-fg',
        'canvas', 'surface', 'subtle', 'line', 'fg', 'muted',
        'success', 'success-ink', 'warning', 'warning-ink', 'danger', 'danger-ink', 'info', 'info-ink',
        'sidebar', 'sidebar-fg', 'sidebar-strong', 'sidebar-hover', 'sidebar-active', 'sidebar-active-fg', 'sidebar-section', 'sidebar-line',
      ],
      radius: ['ctl', 'card', 'box'],
      font: ['display'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

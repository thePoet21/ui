import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { InfoIcon } from '../icons'

export interface TooltipProps {
  content: ReactNode
  children: ReactNode
  side?: 'top' | 'bottom'
  className?: string
}

/** CSS-only tooltip: shows on hover and keyboard focus of the wrapped element. */
export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  return (
    <span className={cn('group/tip relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none invisible absolute left-1/2 z-50 w-max max-w-64 -translate-x-1/2 rounded-box bg-fg px-2.5 py-1.5 text-left text-xs font-normal leading-relaxed text-canvas opacity-0 shadow-lg transition',
          'group-hover/tip:visible group-hover/tip:opacity-100 group-focus-within/tip:visible group-focus-within/tip:opacity-100',
          side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
        )}
      >
        {content}
      </span>
    </span>
  )
}

/** Small ⓘ that reveals help text — keeps long guidance off the page. */
export function InfoTip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Tooltip content={children} side="bottom" className={className}>
      <button type="button" aria-label="More information" className="poet-focus grid size-5 place-items-center rounded-full text-current opacity-50 transition hover:opacity-100">
        <InfoIcon size={14} />
      </button>
    </Tooltip>
  )
}

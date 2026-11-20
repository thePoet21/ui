import { createContext, useContext, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { useStableId } from '../../lib/hooks'
import { InfoTip } from '../Tooltip'

interface FieldCtx {
  id: string
  invalid: boolean
  describedBy?: string
  required?: boolean
}
const FieldContext = createContext<FieldCtx | null>(null)
export const useField = () => useContext(FieldContext)

export interface FieldProps {
  label?: ReactNode
  /** Help text under the control. */
  hint?: ReactNode
  /** Help behind an ⓘ next to the label. */
  info?: ReactNode
  error?: ReactNode
  required?: boolean
  optional?: boolean
  /** Right side of the label row (e.g. "Forgot password?" link or a counter). */
  aside?: ReactNode
  children: ReactNode
  className?: string
  id?: string
  /** Lay label beside the control on wide screens. */
  inline?: boolean
}

/**
 * Wraps any control with label, hint and error. Controls from this pack pick up
 * the id / aria-invalid / aria-describedby automatically.
 */
export function Field({ label, hint, info, error, required, optional, aside, children, className, id, inline }: FieldProps) {
  const auto = useStableId('field')
  const fid = id ?? auto
  const hintId = hint ? `${fid}-hint` : undefined
  const errId = error ? `${fid}-err` : undefined
  const describedBy = [errId, hintId].filter(Boolean).join(' ') || undefined
  return (
    <FieldContext.Provider value={{ id: fid, invalid: !!error, describedBy, required }}>
      <div className={cn(inline ? 'grid gap-1.5 sm:grid-cols-[200px_1fr] sm:items-start sm:gap-4' : 'space-y-1.5', className)}>
        {(label || aside) && (
          <div className={cn('flex items-center justify-between gap-2', inline && 'sm:pt-2')}>
            {label && (
              <label htmlFor={fid} className="flex items-center gap-1 text-sm font-medium text-fg">
                {label}
                {required && <span className="text-danger" aria-hidden>*</span>}
                {optional && <span className="text-xs font-normal text-muted">(optional)</span>}
                {info && <InfoTip>{info}</InfoTip>}
              </label>
            )}
            {aside && <div className="text-xs text-muted">{aside}</div>}
          </div>
        )}
        <div className="space-y-1.5">
          {children}
          {error && (
            <p id={errId} className="text-xs font-medium text-danger-ink" role="alert">
              {error}
            </p>
          )}
          {hint && !error && (
            <p id={hintId} className="text-xs text-muted">
              {hint}
            </p>
          )}
        </div>
      </div>
    </FieldContext.Provider>
  )
}

/** Responsive grid for form fields. Use `className="sm:col-span-2"` on a Field to span. */
export function FormGrid({ children, columns = 2, className }: { children: ReactNode; columns?: 1 | 2 | 3 | 4; className?: string }) {
  const cols = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }[columns]
  return <div className={cn('grid gap-x-5 gap-y-4', cols, className)}>{children}</div>
}

/** Titled block within a long form: description on the left, fields on the right (on wide screens). */
export function FormSection({ title, description, children, className }: { title: ReactNode; description?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid gap-6 border-b border-line py-6 first:pt-0 last:border-0 last:pb-0 lg:grid-cols-[minmax(0,280px)_1fr]', className)}>
      <div>
        <h3 className="font-display text-sm font-semibold text-fg">{title}</h3>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

/** Sticky-able button row at the end of a form. */
export function FormActions({ children, className, sticky }: { children: ReactNode; className?: string; sticky?: boolean }) {
  return (
    <div className={cn('flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end', sticky && 'sticky bottom-0 -mx-5 -mb-5 border-t border-line bg-surface/95 px-5 py-3 backdrop-blur', className)}>
      {children}
    </div>
  )
}

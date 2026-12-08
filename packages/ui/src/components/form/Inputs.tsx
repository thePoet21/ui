import { forwardRef, useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { useStableId } from '../../lib/hooks'
import { ChevronDown, FileIcon, UploadIcon, XIcon } from '../../icons'
import { renderIcon, type IconLike } from '../Button'
import { useField } from './Field'

function useFieldProps(p: { id?: string; 'aria-invalid'?: unknown; 'aria-describedby'?: string; required?: boolean }, invalidProp?: boolean) {
  const f = useField()
  return {
    id: p.id ?? f?.id,
    'aria-invalid': invalidProp || f?.invalid || p['aria-invalid'] ? (true as const) : undefined,
    'aria-describedby': p['aria-describedby'] ?? f?.describedBy,
    required: p.required ?? f?.required,
  }
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  /** Icon inside the left edge. */
  icon?: IconLike
  /** Text or node attached to the left (e.g. "MWK", "https://"). */
  prefix?: ReactNode
  suffix?: ReactNode
  invalid?: boolean
  /** Show a clear (×) button when there is a value. */
  onClear?: () => void
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ icon, prefix, suffix, invalid, onClear, className, ...rest }, ref) {
  const fp = useFieldProps(rest, invalid)
  const plain = !icon && !prefix && !suffix && !onClear
  if (plain) return <input ref={ref} className={cn('poet-field', className)} {...rest} {...fp} />
  return (
    <div className={cn('poet-field flex items-center gap-2 !py-0 !pr-1.5 focus-within:outline-none', !!fp['aria-invalid'] && 'border-danger', rest.disabled && 'cursor-not-allowed opacity-60 bg-subtle', className)} aria-invalid={fp['aria-invalid']}>
      {icon && <span className="shrink-0 text-muted">{renderIcon(icon, 'size-4')}</span>}
      {prefix && <span className="shrink-0 border-r border-line pr-2 text-sm text-muted">{prefix}</span>}
      <input ref={ref} className="h-(--poet-ctl-h) min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted/70 disabled:cursor-not-allowed" {...rest} {...fp} />
      {onClear && rest.value ? (
        <button type="button" onClick={onClear} aria-label="Clear" className="grid size-6 shrink-0 place-items-center rounded text-muted hover:bg-subtle hover:text-fg">
          <XIcon size={14} />
        </button>
      ) : null}
      {suffix && <span className="shrink-0 pr-1.5 text-sm text-muted">{suffix}</span>}
    </div>
  )
})

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
  /** Show "120 / 500" under the box when maxLength is set. */
  showCount?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ invalid, className, showCount, rows = 4, ...rest }, ref) {
  const fp = useFieldProps(rest, invalid)
  const len = typeof rest.value === 'string' ? rest.value.length : 0
  return (
    <div>
      <textarea ref={ref} rows={rows} className={cn('poet-field resize-y !rounded-box', className)} {...rest} {...fp} />
      {showCount && rest.maxLength && (
        <p className="mt-1 text-right text-xs tabular-nums text-muted">
          {len} / {rest.maxLength}
        </p>
      )}
    </div>
  )
})

export type Option<V extends string | number = string> = { value: V; label: ReactNode; disabled?: boolean; description?: ReactNode; icon?: IconLike }

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options?: Option<string | number>[]
  placeholder?: string
  invalid?: boolean
}

/** Native select, styled. Use Combobox for search or multi-select. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ options, placeholder, invalid, className, children, ...rest }, ref) {
  const fp = useFieldProps(rest, invalid)
  return (
    <div className="relative">
      <select ref={ref} className={cn('poet-field appearance-none pr-9', className)} {...rest} {...fp}>
        {placeholder && (
          <option value="" disabled={rest.required}>
            {placeholder}
          </option>
        )}
        {options?.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {typeof o.label === 'string' ? o.label : String(o.value)}
          </option>
        ))}
        {children}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
    </div>
  )
})

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode
  description?: ReactNode
  indeterminate?: boolean
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, description, indeterminate, className, id, ...rest }, ref) {
  const auto = useStableId('cb')
  const cid = id ?? auto
  const setRef = (el: HTMLInputElement | null) => {
    if (el) el.indeterminate = !!indeterminate
    if (typeof ref === 'function') ref(el)
    else if (ref) ref.current = el
  }
  const box = (
    <input
      ref={setRef}
      id={cid}
      type="checkbox"
      className={cn('poet-focus size-4 shrink-0 cursor-pointer rounded-[4px] border-line accent-[var(--poet-primary)] disabled:cursor-not-allowed', !label && className)}
      {...rest}
    />
  )
  if (!label) return box
  return (
    <label htmlFor={cid} className={cn('flex cursor-pointer items-start gap-2.5 text-sm', rest.disabled && 'cursor-not-allowed opacity-60', className)}>
      <span className="mt-0.5 flex">{box}</span>
      <span>
        <span className="font-medium text-fg">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </span>
    </label>
  )
})

export interface RadioGroupProps<V extends string> {
  name?: string
  value: V | undefined
  onChange: (v: V) => void
  options: Option<V>[]
  /** "cards" renders bordered tiles (good for plan/type choices). */
  variant?: 'list' | 'cards'
  direction?: 'vertical' | 'horizontal'
  className?: string
}

export function RadioGroup<V extends string>({ name, value, onChange, options, variant = 'list', direction = 'vertical', className }: RadioGroupProps<V>) {
  const auto = useStableId('rg')
  const f = useField()
  const n = name ?? auto
  return (
    <div
      role="radiogroup"
      aria-labelledby={f?.id}
      className={cn('flex gap-2', direction === 'vertical' ? 'flex-col' : 'flex-wrap', variant === 'cards' && direction === 'horizontal' && 'grid sm:grid-cols-3', className)}
    >
      {options.map((o) => {
        const checked = value === o.value
        return (
          <label
            key={o.value}
            className={cn(
              'flex cursor-pointer items-start gap-2.5 text-sm',
              variant === 'cards' && ['rounded-box border p-3.5 transition', checked ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-line hover:bg-subtle'],
              o.disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <input type="radio" name={n} value={o.value} checked={checked} disabled={o.disabled} onChange={() => onChange(o.value)} className="poet-focus mt-0.5 size-4 accent-[var(--poet-primary)]" />
            <span>
              <span className="font-medium text-fg">{o.label}</span>
              {o.description && <span className="block text-xs text-muted">{o.description}</span>}
            </span>
          </label>
        )
      })}
    </div>
  )
}

export interface SwitchProps {
  checked: boolean
  onChange: (v: boolean) => void
  label?: ReactNode
  description?: ReactNode
  disabled?: boolean
  size?: 'sm' | 'md'
  className?: string
  id?: string
}

export function Switch({ checked, onChange, label, description, disabled, size = 'md', className, id }: SwitchProps) {
  const auto = useStableId('sw')
  const f = useField()
  const sid = id ?? f?.id ?? auto
  const btn = (
    <button
      id={sid}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'poet-focus relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'h-5 w-9' : 'h-6 w-11',
        checked ? 'bg-primary' : 'bg-line',
      )}
    >
      <span
        className={cn(
          'inline-block rounded-full bg-white shadow transition-transform',
          size === 'sm' ? 'size-4' : 'size-5',
          checked ? (size === 'sm' ? 'translate-x-[18px]' : 'translate-x-[22px]') : 'translate-x-0.5',
        )}
      />
    </button>
  )
  if (!label) return btn
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <label htmlFor={sid} className="cursor-pointer text-sm">
        <span className="font-medium text-fg">{label}</span>
        {description && <span className="block text-xs text-muted">{description}</span>}
      </label>
      {btn}
    </div>
  )
}

export interface FileDropProps {
  onFiles: (files: File[]) => void
  accept?: string
  multiple?: boolean
  /** Max size per file in MB. */
  maxSizeMb?: number
  files?: File[]
  onRemove?: (file: File) => void
  hint?: ReactNode
  className?: string
}

/** Drag-and-drop upload zone with file list. */
export function FileDrop({ onFiles, accept, multiple, maxSizeMb, files, onRemove, hint, className }: FileDropProps) {
  const [over, setOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const f = useField()
  const take = (list: FileList | null) => {
    if (!list) return
    let arr = Array.from(list)
    if (maxSizeMb) {
      const big = arr.filter((x) => x.size > maxSizeMb * 1024 * 1024)
      setError(big.length ? `${big.map((b) => b.name).join(', ')} exceed${big.length === 1 ? 's' : ''} ${maxSizeMb} MB` : null)
      arr = arr.filter((x) => x.size <= maxSizeMb * 1024 * 1024)
    }
    if (arr.length) onFiles(multiple ? arr : arr.slice(0, 1))
  }
  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={0}
        aria-describedby={f?.describedBy}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          take(e.dataTransfer.files)
        }}
        className={cn(
          'poet-focus flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed px-6 py-8 text-center transition',
          over ? 'border-primary bg-primary/5' : 'border-line hover:border-primary/50 hover:bg-subtle/60',
          f?.invalid && 'border-danger',
        )}
      >
        <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary-ink">
          <UploadIcon size={20} />
        </span>
        <p className="text-sm">
          <span className="font-semibold text-primary-ink">Click to upload</span> <span className="text-muted">or drag and drop</span>
        </p>
        {hint && <p className="text-xs text-muted">{hint}</p>}
        <input id={f?.id} ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => (take(e.target.files), (e.target.value = ''))} />
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-danger-ink">{error}</p>}
      {!!files?.length && (
        <ul className="mt-3 space-y-2">
          {files.map((file) => (
            <li key={file.name + file.size} className="flex items-center gap-3 rounded-box border border-line bg-surface px-3 py-2 text-sm">
              <FileIcon size={16} className="shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-xs tabular-nums text-muted">{(file.size / 1024).toFixed(0)} KB</span>
              {onRemove && (
                <button type="button" onClick={() => onRemove(file)} aria-label={`Remove ${file.name}`} className="grid size-6 place-items-center rounded text-muted hover:bg-subtle hover:text-danger">
                  <XIcon size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

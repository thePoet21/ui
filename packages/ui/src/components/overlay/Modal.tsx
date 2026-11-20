import { useRef, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/cn'
import { useEscape, useFocusTrap, usePresence, useScrollLock, useStableId } from '../../lib/hooks'
import { XIcon } from '../../icons'
import { renderIcon, type IconLike } from '../Button'

const SIZES = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-[min(96vw,1400px)]' }

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  icon?: IconLike
  children?: ReactNode
  /** Footer buttons, right aligned. */
  footer?: ReactNode
  size?: keyof typeof SIZES
  /** When set, the body is a <form> and Enter submits. */
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void
  /** Block closing by backdrop/Escape (e.g. while saving). */
  dismissible?: boolean
  className?: string
  bodyClassName?: string
}

/**
 * Accessible dialog: portal, focus trap, Escape/backdrop close, scroll lock,
 * sticky header/footer with a scrolling body.
 */
export function Modal({ open, onClose, title, description, icon, children, footer, size = 'md', onSubmit, dismissible = true, className, bodyClassName }: ModalProps) {
  const mounted = usePresence(open, 150)
  const panel = useRef<HTMLDivElement>(null)
  const titleId = useStableId('modal-title')
  const descId = useStableId('modal-desc')
  useScrollLock(open)
  useFocusTrap(panel, open)
  useEscape(() => dismissible && onClose(), open)
  if (!mounted || typeof document === 'undefined') return null

  const Body = (onSubmit ? 'form' : 'div') as 'form'
  return createPortal(
    <div className={cn('fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4', !open && 'pointer-events-none')}>
      <div
        className={cn('absolute inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-150', open ? 'opacity-100 animate-kiln-fade' : 'opacity-0')}
        onClick={() => dismissible && onClose()}
        aria-hidden
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-card border border-line bg-surface text-fg shadow-2xl outline-none sm:rounded-card',
          'transition duration-150',
          open ? 'animate-kiln-pop opacity-100' : 'translate-y-2 opacity-0',
          SIZES[size],
          className,
        )}
      >
        <Body
          className="flex min-h-0 flex-1 flex-col"
          {...(onSubmit
            ? {
                onSubmit: (e: FormEvent<HTMLFormElement>) => {
                  e.preventDefault()
                  onSubmit(e)
                },
                noValidate: true,
              }
            : {})}
        >
          {(title || icon) && (
            <div className="flex items-start gap-3 border-b border-line px-5 py-4">
              {icon && <span className="grid size-9 shrink-0 place-items-center rounded-ctl bg-primary/10 text-primary-ink">{renderIcon(icon, 'size-[18px]')}</span>}
              <div className="min-w-0 flex-1">
                {title && <h2 id={titleId} className="font-display text-lg font-semibold leading-tight">{title}</h2>}
                {description && <p id={descId} className="mt-0.5 text-sm text-muted">{description}</p>}
              </div>
              {dismissible && (
                <button type="button" onClick={onClose} aria-label="Close" className="kiln-focus -mr-1 grid size-8 shrink-0 place-items-center rounded-ctl text-muted hover:bg-subtle hover:text-fg">
                  <XIcon size={18} />
                </button>
              )}
            </div>
          )}
          <div className={cn('kiln-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5', bodyClassName)}>{children}</div>
          {footer && <div className="flex flex-col-reverse gap-2 border-t border-line bg-subtle/50 px-5 py-3.5 sm:flex-row sm:justify-end">{footer}</div>}
        </Body>
      </div>
    </div>,
    document.body,
  )
}

export interface DrawerProps extends Omit<ModalProps, 'size'> {
  side?: 'right' | 'left'
  width?: 'sm' | 'md' | 'lg' | 'xl'
}

const WIDTHS = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-xl', xl: 'max-w-3xl' }

/** Side sheet for quick edits, filters and record previews. */
export function Drawer({ open, onClose, title, description, icon, children, footer, side = 'right', width = 'md', onSubmit, dismissible = true, className, bodyClassName }: DrawerProps) {
  const mounted = usePresence(open, 220)
  const panel = useRef<HTMLDivElement>(null)
  const titleId = useStableId('drawer-title')
  useScrollLock(open)
  useFocusTrap(panel, open)
  useEscape(() => dismissible && onClose(), open)
  if (!mounted || typeof document === 'undefined') return null
  const Body = (onSubmit ? 'form' : 'div') as 'form'
  return createPortal(
    <div className={cn('fixed inset-0 z-50 flex', side === 'right' ? 'justify-end' : 'justify-start', !open && 'pointer-events-none')}>
      <div className={cn('absolute inset-0 bg-black/40 transition-opacity duration-200', open ? 'opacity-100 animate-kiln-fade' : 'opacity-0')} onClick={() => dismissible && onClose()} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={cn(
          'relative flex h-full w-full flex-col border-line bg-surface text-fg shadow-2xl outline-none transition-transform duration-200',
          side === 'right' ? 'border-l' : 'border-r',
          open ? (side === 'right' ? 'translate-x-0 animate-kiln-slide-left' : 'translate-x-0') : side === 'right' ? 'translate-x-full' : '-translate-x-full',
          WIDTHS[width],
          className,
        )}
      >
        <Body
          className="flex min-h-0 flex-1 flex-col"
          {...(onSubmit
            ? {
                onSubmit: (e: FormEvent<HTMLFormElement>) => {
                  e.preventDefault()
                  onSubmit(e)
                },
                noValidate: true,
              }
            : {})}
        >
          <div className="flex items-start gap-3 border-b border-line px-5 py-4">
            {icon && <span className="grid size-9 shrink-0 place-items-center rounded-ctl bg-primary/10 text-primary-ink">{renderIcon(icon, 'size-[18px]')}</span>}
            <div className="min-w-0 flex-1">
              {title && <h2 id={titleId} className="font-display text-lg font-semibold leading-tight">{title}</h2>}
              {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="kiln-focus -mr-1 grid size-8 shrink-0 place-items-center rounded-ctl text-muted hover:bg-subtle hover:text-fg">
              <XIcon size={18} />
            </button>
          </div>
          <div className={cn('kiln-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5', bodyClassName)}>{children}</div>
          {footer && <div className="flex justify-end gap-2 border-t border-line bg-subtle/50 px-5 py-3.5">{footer}</div>}
        </Body>
      </div>
    </div>,
    document.body,
  )
}

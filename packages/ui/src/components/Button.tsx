import { createContext, forwardRef, isValidElement, useContext, type ButtonHTMLAttributes, type ComponentType, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import { KLink } from '../theme/PoetProvider'
import { Spinner } from './Feedback'
import { Icon, hasIcon, type IconName } from '../icons/Icon'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'soft' | 'danger' | 'success' | 'link'
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

/** An icon as a component (lucide/heroicons/phosphor) or a ready element. */
export type IconLike = IconName | ComponentType<{ className?: string }> | ReactNode

export function renderIcon(icon: IconLike | undefined, className = 'size-4 shrink-0') {
  if (!icon) return null
  // Icon names from the Poet set (or registered by the system): icon="invoice"
  if (typeof icon === 'string' && hasIcon(icon)) return <Icon name={icon} className={className} />
  if (isValidElement(icon)) return icon
  if (typeof icon === 'function' || (typeof icon === 'object' && icon !== null && '$$typeof' in icon)) {
    const C = icon as ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
    return <C className={className} aria-hidden />
  }
  return icon as ReactNode
}

/** True inside a PageHeader banner: buttons switch to their on-brand look. */
export const OnBrandContext = createContext(false)

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-fg hover:bg-primary-strong shadow-sm',
  secondary: 'bg-secondary text-secondary-fg hover:brightness-95 shadow-sm',
  outline: 'border border-line bg-surface text-fg hover:bg-subtle shadow-sm',
  ghost: 'text-fg hover:bg-subtle',
  soft: 'bg-primary/10 text-primary-ink hover:bg-primary/15',
  danger: 'bg-danger text-white hover:brightness-95 shadow-sm',
  success: 'bg-success text-white hover:brightness-95 shadow-sm',
  link: 'text-primary-ink underline-offset-4 hover:underline !h-auto !px-0',
}

const ON_BRAND: Partial<Record<ButtonVariant, string>> = {
  primary: 'bg-white text-primary-strong hover:bg-white/90 shadow-sm',
  secondary: 'bg-secondary text-secondary-fg hover:brightness-95',
  outline: 'border border-white/35 bg-white/10 text-white hover:bg-white/20',
  ghost: 'text-white hover:bg-white/15',
  soft: 'bg-white/15 text-white hover:bg-white/25',
  danger: 'border border-white/30 bg-white/10 text-white hover:bg-danger hover:border-danger',
}

const SIZES: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1',
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-(--poet-ctl-h) px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: IconLike
  iconRight?: IconLike
  /** Render as a link (uses the router link from PoetProvider). */
  href?: string
  block?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, icon, iconRight, href, block, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  const onBrand = useContext(OnBrandContext)
  const cls = cn(
    'poet-focus inline-flex select-none items-center justify-center whitespace-nowrap rounded-ctl font-semibold transition disabled:pointer-events-none disabled:opacity-50',
    SIZES[size],
    (onBrand && ON_BRAND[variant]) || VARIANTS[variant],
    block && 'w-full',
    className,
  )
  const iconCls = size === 'lg' ? 'size-5 shrink-0' : size === 'xs' || size === 'sm' ? 'size-3.5 shrink-0' : 'size-4 shrink-0'
  const content = (
    <>
      {loading ? <Spinner className={iconCls} /> : renderIcon(icon, iconCls)}
      {children}
      {renderIcon(iconRight, iconCls)}
    </>
  )
  if (href && !disabled) {
    return (
      <KLink href={href} className={cls} aria-label={rest['aria-label']} title={rest.title}>
        {content}
      </KLink>
    )
  }
  return (
    <button ref={ref} type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  )
})

export interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'iconRight' | 'children'> {
  icon: IconLike
  /** Accessible name (also shown as tooltip). */
  label: string
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, size = 'md', variant = 'ghost', className, ...rest },
  ref,
) {
  const dim = { xs: 'w-7 !px-0', sm: 'w-8 !px-0', md: 'w-(--poet-ctl-h) !px-0', lg: 'w-12 !px-0' }[size]
  return <Button ref={ref} size={size} variant={variant} icon={icon} aria-label={label} title={label} className={cn(dim, className)} {...rest} />
})

/** Joins buttons into a segmented group. */
export function ButtonGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('inline-flex rounded-ctl shadow-sm [&>*]:rounded-none [&>*]:shadow-none [&>*:first-child]:rounded-l-ctl [&>*:last-child]:rounded-r-ctl [&>*+*]:-ml-px', className)}>
      {children}
    </div>
  )
}

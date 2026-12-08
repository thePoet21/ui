import { useSyncExternalStore, type SVGProps } from 'react'
import { getGlyph, iconStore, type IconName } from '@thepoet21/core'
import { cn } from '../lib/cn'

/**
 * Poet icons render from the shared registry in @thepoet21/core, so a system can add
 * its own glyphs or redraw any built-in one (registerIcons), on web and native
 * alike. Style (line / duotone / bold), weight and accent follow the theme.
 */
export { registerIcons, hasIcon, listIcons, type IconName, type CustomGlyph } from '@thepoet21/core'

const warned = new Set<string>()

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: IconName
  /** Pixel size (CSS size classes like `size-4` win when present). */
  size?: number
  /** Accessible label. Without it the icon is decorative (aria-hidden). */
  title?: string
}

export function Icon({ name, size = 20, title, className, ...rest }: IconProps) {
  useSyncExternalStore(iconStore.subscribe, iconStore.getVersion, iconStore.getVersion)
  const g = getGlyph(name)
  if (!g) {
    if (!warned.has(name)) {
      warned.add(name)
      console.warn(`[poet] Unknown icon "${name}". Register it with registerIcons().`)
    }
    return null
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('poet-icon shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      data-icon={name}
      {...rest}
    >
      {title && <title>{title}</title>}
      {g.accent && <path className="ki-accent" d={g.accent} />}
      {g.d && <path d={g.d} />}
      {g.solid && <path d={g.solid} fill="currentColor" stroke="none" />}
    </svg>
  )
}

/** Turns a name into a component, e.g. for libraries that expect `icon={Component}`. */
export function createIcon(name: IconName) {
  const C = ({ size, className, ...rest }: Omit<IconProps, 'name'>) => <Icon name={name} size={size ?? 16} className={className} {...rest} />
  C.displayName = `Icon(${name})`
  return C
}

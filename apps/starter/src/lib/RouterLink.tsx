import { forwardRef, type AnchorHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'

/**
 * Adapts react-router's <Link to> to the pack's `href` link contract.
 * For Inertia use `@inertiajs/react`'s Link (already takes href); for Next.js, next/link.
 */
export const RouterLink = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(function RouterLink({ href, ...rest }, ref) {
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return <a ref={ref} href={href} {...rest} />
  return <Link ref={ref} to={href} {...rest} />
})

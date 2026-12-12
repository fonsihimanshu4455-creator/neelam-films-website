import { Link } from 'react-router-dom'
import Magnetic from './Magnetic'

/**
 * Brand pill button.
 * Variants: primary (burgundy) | gold | outline | white | ghost | dark
 */
const VARIANTS = {
  primary: 'text-bone bg-primary-700 hover:bg-primary-800',
  gold: 'text-bone bg-primary-700 hover:bg-primary-800',
  outline: 'text-primary-700 border border-primary-700/50 hover:bg-primary-700 hover:text-bone',
  white: 'text-primary-700 bg-bone hover:bg-cream-50',
  ghost: 'text-ink-900 border border-cream-300 hover:border-primary-700 hover:text-primary-700',
  dark: 'text-bone border border-bone/40 hover:border-bone hover:bg-bone/10',
}

export default function Button({
  children,
  to,
  href,
  variant = 'primary',
  className = '',
  magnetic = false,
  ...props
}) {
  const base =
    'group relative inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[3px] px-6 py-3 text-[15px] font-semibold transition-[background-color,border-color,color,transform] duration-200 active:translate-y-px ' +
    (VARIANTS[variant] || VARIANTS.primary) +
    ' ' +
    className

  const content = <span className="relative z-10 inline-flex items-center gap-2">{children}</span>

  let el
  if (to) {
    el = <Link to={to} className={base} {...props}>{content}</Link>
  } else if (href) {
    el = <a href={href} target="_blank" rel="noopener noreferrer" className={base} {...props}>{content}</a>
  } else {
    el = <button className={base} {...props}>{content}</button>
  }

  return magnetic ? <Magnetic strength={0.2}>{el}</Magnetic> : el
}

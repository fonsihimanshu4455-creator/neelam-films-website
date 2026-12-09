import { ArrowUpRight } from 'lucide-react'

/** Underlines on hover; external links open in a new tab and show a small arrow. */
export default function ContactLink({ href, children, className = '' }) {
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={`group/cl inline underline-offset-4 decoration-1 hover:text-primary-700 hover:underline focus-visible:underline ${className}`}
    >
      {children}
      {external && (
        <>
          <ArrowUpRight
            size={14}
            aria-hidden="true"
            className="ml-0.5 inline -translate-y-px opacity-60 transition-opacity group-hover/cl:opacity-100"
          />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      )}
    </a>
  )
}

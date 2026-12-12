import { Link } from 'react-router-dom'

/**
 * Neelam Films brand logo — the transparent PNG, used directly.
 */
export default function Logo({ className = 'h-[74px] w-auto', to = '/' }) {
  const img = (
    <img
      src="/logo.webp"
      width="168"
      height="168"
      alt="Neelam Films — Production House & Live Events"
      className={className}
    />
  )

  return to ? (
    <Link to={to} className="inline-flex items-center transition hover:opacity-90">
      {img}
    </Link>
  ) : (
    img
  )
}

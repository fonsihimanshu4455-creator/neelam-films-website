import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'
import Seo from '../components/common/Seo'

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <Seo title="Page Not Found — Neelam Films" noindex />
      <span className="font-display text-[clamp(6rem,18vw,10rem)] font-bold leading-none tabular-nums text-primary-700">404</span>
      <h1 className="mt-4 text-display-sm text-ink-950">Page Not Found</h1>
      <p className="mt-2 max-w-md text-slate-400">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-[3px] bg-primary-700 px-6 py-3 text-[15px] font-semibold text-bone transition hover:bg-primary-800"
      >
        <Home size={18} /> Back to Home
      </Link>
    </div>
  )
}

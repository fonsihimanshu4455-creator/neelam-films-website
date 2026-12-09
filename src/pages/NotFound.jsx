import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Seo from '../components/common/Seo'
import AsciiLogo from '../components/common/AsciiLogo'

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-6xl flex-col items-center justify-center px-5 py-16 text-center md:px-8">
      <Seo title="Page Not Found — Neelam Films" noindex />
      <AsciiLogo lines={['NEELAM', 'FILMS']} label="Neelam Films" className="h-[170px] sm:h-[300px] md:h-[360px]" />
      <p className="mt-6 font-data text-[13px] uppercase tracking-[0.12em] text-ink-700">Error 404</p>
      <h1 className="mt-3 font-title text-[1.75rem] font-semibold leading-tight text-ink-950 md:text-[2rem]">
        This page isn&rsquo;t here.
      </h1>
      <p className="mt-3 max-w-md text-body text-ink-700">
        The link may be old, or the page has moved. Start from the home page.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-[3px] bg-primary-700 px-6 text-[15px] font-semibold text-bone transition-[background-color,transform] duration-150 hover:bg-primary-800 active:scale-[0.97]"
      >
        <ArrowLeft size={18} aria-hidden="true" /> Back to home
      </Link>
    </section>
  )
}

import Seo from './Seo'
import { POLICY_UPDATED, POLICY_VERSION } from '../../lib/legal'

/** A detail only the business can supply. Shown highlighted until it is filled in. */
export function P({ children }) {
  return <mark className="rounded-[3px] bg-gold-400/30 px-1 text-ink-950">[PLACEHOLDER: {children}]</mark>
}

/** Shared layout for Privacy, Terms and Refund & Cancellation. */
export default function LegalPage({ title, description, path, intro, children }) {
  return (
    <article className="bg-bone pb-20 pt-[124px] md:pt-[148px]">
      <Seo title={`${title} — Neelam Films`} description={description} path={path} />
      <header className="mx-auto max-w-3xl px-5 md:px-8">
        <h1 className="font-title text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-ink-950">{title}</h1>
        <p className="mt-4 font-data text-small text-ink-700">
          Version {POLICY_VERSION} · Last updated {POLICY_UPDATED}
        </p>
        {intro && <p className="mt-6 text-lg leading-relaxed text-ink-900">{intro}</p>}
      </header>
      <div
        className="mx-auto mt-10 max-w-3xl px-5 text-[16px] leading-relaxed text-ink-900 md:px-8
          [&_a]:font-semibold [&_a]:text-primary-700 [&_a]:underline [&_a]:underline-offset-4
          [&_h2]:mt-12 [&_h2]:scroll-mt-28 [&_h2]:font-title [&_h2]:text-[1.5rem] [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:text-ink-950
          [&_h3]:mt-7 [&_h3]:font-title [&_h3]:text-[1.125rem] [&_h3]:font-semibold [&_h3]:text-ink-950
          [&_li]:mt-2 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6
          [&_table]:mt-4 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[15px]
          [&_td]:border [&_td]:border-cream-300 [&_td]:p-3 [&_td]:align-top
          [&_th]:border [&_th]:border-cream-300 [&_th]:bg-cream-200 [&_th]:p-3 [&_th]:text-left [&_th]:align-top"
      >
        {children}
      </div>
    </article>
  )
}

import { ChevronDown } from 'lucide-react'
import SectionHeader from './SectionHeader'

/**
 * FAQ section built on <details>: keyboard and screen-reader support come from
 * the browser, answers stay in the HTML, and there is no height animation to
 * switch off for reduced motion. `name` makes it one-open-at-a-time.
 */
export default function Faq({ faqs, title = 'Frequently asked questions', subtitle, className = '' }) {
  return (
    <section className={`px-5 py-24 md:px-8 md:py-32 ${className}`}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-14 flex justify-center text-center">
          <SectionHeader title={title} subtitle={subtitle} />
        </div>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <details
              key={f.q}
              name="faq"
              open={i === 0}
              className="group rounded-2xl border border-cream-300 bg-cream-100 open:border-primary-700/40"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-6 py-5 [&::-webkit-details-marker]:hidden">
                <span className="font-title text-body font-semibold text-primary-700">{f.q}</span>
                <ChevronDown
                  size={20}
                  aria-hidden="true"
                  className="shrink-0 text-primary-700 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="max-w-[65ch] px-6 pb-5 text-body text-ink-700">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

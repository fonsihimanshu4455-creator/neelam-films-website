import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useData } from '../../context/DataContext'
import ContactLink from './ContactLink'
import { telHref, waHref } from '../../lib/contactLinks'

/**
 * Two-column FAQ: heading and a "still stuck?" line on the left, an accordion on
 * the right. One answer open at a time. The height opens with a CSS grid-rows
 * transition (interruptible, no JS measuring); reduced motion skips it.
 */
export default function Faq({ faqs, title = 'Frequently asked questions', subtitle, className = '' }) {
  const { data } = useData()
  const contact = data.contact
  const [open, setOpen] = useState(0)
  const uid = useId()

  return (
    <section className={`px-5 py-24 md:px-8 md:py-32 ${className}`}>
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="section-title text-h2 text-ink-900">{title}</h2>
          {subtitle && <p className="section-sub mt-4 max-w-[40ch] text-body text-ink-700">{subtitle}</p>}
          <p className="mt-8 max-w-[40ch] border-t border-cream-300 pt-6 text-body text-ink-900">
            Didn’t find your answer?{' '}
            <ContactLink href={telHref(contact)} className="font-semibold text-primary-700">
              Call
            </ContactLink>{' '}
            or{' '}
            <ContactLink href={waHref(contact)} className="whitespace-nowrap font-semibold text-primary-700">
              WhatsApp us
            </ContactLink>
            .
          </p>
        </div>

        <ul className="border-t border-cream-300">
          {faqs.map((f, i) => {
            const isOpen = open === i
            const btn = `${uid}-q${i}`
            const panel = `${uid}-a${i}`
            return (
              <li key={f.q} className="border-b border-cream-300">
                <h3 className="m-0 [text-wrap:wrap]">
                  <button
                    id={btn}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-6 py-5 text-left font-title text-body-lg font-semibold tracking-normal text-ink-950 transition-colors hover:text-primary-700"
                  >
                    {f.q}
                    <ChevronDown
                      size={20}
                      aria-hidden="true"
                      className={`shrink-0 text-primary-700 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panel}
                  role="region"
                  aria-labelledby={btn}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[65ch] pb-6 pr-10 text-body text-ink-700">{f.a}</p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

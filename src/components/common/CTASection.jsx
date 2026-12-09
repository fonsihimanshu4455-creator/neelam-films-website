import { Phone } from 'lucide-react'
import { useData } from '../../context/DataContext'
import Button from './Button'

/**
 * Closing Burgundy field: the three ways to reach the crew.
 * (`image` is still accepted from older callers but no longer drawn.)
 */
export default function CTASection({
  title = 'Tell us what you’re shooting.',
  subtitle = 'Send the date, the place and what you need. We send a free quote within 24 hours.',
}) {
  const { data } = useData()
  const contact = data.contact

  return (
    <section className="bg-primary-700">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 md:px-8 md:py-28 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2 className="max-w-[16ch] text-[clamp(2.5rem,5.6vw,5rem)] font-extrabold uppercase leading-[0.92] !text-bone">
            {title}
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-primary-50">{subtitle}</p>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5 lg:items-end">
          <a
            href={`tel:${contact.phoneRaw}`}
            className="inline-flex items-center gap-3 font-mono text-[clamp(1.5rem,2.6vw,2.25rem)] text-bone underline decoration-bone/40 underline-offset-8 transition-colors hover:decoration-bone"
          >
            <Phone size={24} aria-hidden="true" />
            {contact.phone}
          </a>
          <div className="flex flex-wrap gap-3">
            <Button to="/contact" variant="white">Get a quote</Button>
            <Button href={`https://wa.me/${contact.whatsapp}?text=Hi%20Neelam%20Films`} variant="dark">
              WhatsApp us
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

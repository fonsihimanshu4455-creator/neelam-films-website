import { Check } from 'lucide-react'
import SectionHeader from '../common/SectionHeader'
import Button from '../common/Button'

/**
 * Packages straight from services.json (name, price, unit, features). All cards
 * are equal: no "Popular" highlight until the studio says which one books most.
 */
export default function PricingCards({ service }) {
  return (
    <section className="border-t border-cream-300 px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 flex justify-center text-center">
          <SectionHeader
            title="Packages"
            subtitle="Starting prices. Your final quote depends on the date, scope and add-ons."
          />
        </div>
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {service.pricing.map((p) => (
            <li key={p.name} className="flex flex-col rounded-[3px] border border-cream-300 bg-white p-7 md:p-8">
              <h3 className="font-title text-h3 font-semibold text-ink-950">{p.name}</h3>
              <p className="mt-5 border-b border-cream-300 pb-6">
                <span className="block font-display text-[2.5rem] font-bold leading-none tabular-nums text-primary-700">
                  {p.price}
                </span>
                <span className="mt-2 block text-small text-ink-700">{p.unit}</span>
              </p>
              <ul className="mt-6 flex-1 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-body text-ink-900">
                    <Check size={18} aria-hidden="true" className="mt-1 shrink-0 text-primary-700" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                to={`/contact?service=${encodeURIComponent(service.title)}&message=${encodeURIComponent(
                  `Hi Neelam Films, I'm interested in the "${p.name}" package (${p.price} / ${p.unit}) for ${service.title}. Please share more details.`
                )}`}
                variant="outline"
                className="mt-8 w-full"
              >
                Book this<span className="sr-only">: {p.name}</span>
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

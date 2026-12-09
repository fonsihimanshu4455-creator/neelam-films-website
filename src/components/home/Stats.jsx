import { useData } from '../../context/DataContext'

/**
 * The one place the numbers appear (admin: Hero → stats), with the plain
 * statement of what the crew does. Static: nothing counts up or fades in.
 */
export default function Stats() {
  const { data } = useData()
  const stats = data.hero.stats

  return (
    <section className="bg-ink-950 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <p className="max-w-[34ch] font-display text-[clamp(1.9rem,3.6vw,3.25rem)] font-bold leading-[1.08] text-bone">
          Neelam Films started in Delhi in 1995 with a single camera. Today the same crew shoots films
          and ads, runs sound, light and LED for live events, streams them, and records in its own
          studios.
        </p>

        <dl className="mt-16 grid grid-cols-2 border-t border-bone/15 md:mt-24 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col border-bone/15 py-8 pr-4 md:py-10 ${i % 2 ? 'pl-5 md:pl-8 border-l' : ''} ${
                i > 1 ? 'border-t lg:border-t-0' : ''
              } ${i === 2 ? 'lg:border-l lg:pl-8' : ''}`}
            >
              <dt className="order-2 mt-3 text-base text-cream-200">{s.label}</dt>
              <dd className="order-1 font-display text-[clamp(3.25rem,7vw,6rem)] font-extrabold leading-none text-bone">
                {Number(s.value).toLocaleString('en-IN')}
                <span className="text-gold-400">{s.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

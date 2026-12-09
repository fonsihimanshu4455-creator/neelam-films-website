import { useData } from '../../context/DataContext'

const SHOW = 4

/**
 * Client words, name only. No star ratings, no carousel: the first four
 * reviews from admin (Testimonials) in the order they are listed there.
 */
export default function Testimonials() {
  const { data } = useData()
  const items = data.testimonials.slice(0, SHOW)
  if (!items.length) return null

  return (
    <section className="bg-cream-50 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <h2 className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-extrabold uppercase leading-[0.95]">
          In our clients&apos; words
        </h2>

        <ul className="mt-12 grid gap-x-16 md:mt-16 md:grid-cols-2">
          {items.map((t) => (
            <li key={t.id} className="border-t border-cream-300 py-8 md:py-10">
              <blockquote>
                <p className="max-w-[60ch] text-lg leading-relaxed text-ink-900 md:text-xl">“{t.quote}”</p>
                <footer className="mt-5 text-[15px] font-semibold text-ink-700">{t.name}</footer>
              </blockquote>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

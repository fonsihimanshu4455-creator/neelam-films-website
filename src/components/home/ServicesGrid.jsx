import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useData } from '../../context/DataContext'

// Presentation groups. Any service added later in admin lands in Digital.
const GROUPS = [
  { name: 'Production', ids: ['production', 'live-events', 'live-streaming'] },
  { name: 'Studios', ids: ['recording-studio', 'podcast', 'equipment-rental'] },
]

/**
 * Photo slot with a fixed frame: any photo the owner sends (16:10 or larger)
 * crops to fit, so swapping photos never moves the layout.
 */
function Frame({ src, alt, className = '' }) {
  return (
    <div className={`relative overflow-hidden bg-ink-950 ${className}`}>
      {src && (
        <img
          src={src}
          // Bundled service photos also ship a 640px copy for phones; admin-set URLs are used as given
          srcSet={/^\/services\/[a-z-]+\.webp$/.test(src) ? `${src.replace('.webp', '-640.webp')} 640w, ${src} 1280w` : undefined}
          sizes="(min-width: 1024px) 50vw, 100vw"
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  )
}

function Row({ s, size }) {
  const big = size === 'lg'
  return (
    <li className="border-t border-cream-300 first:border-t-0">
      <Link
        to={s.slug}
        className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 py-5 outline-offset-4 md:py-6"
      >
        <span
          className={`font-title font-semibold leading-tight text-ink-950 transition-colors group-hover:text-primary-700 ${
            big ? 'text-[clamp(1.75rem,2.6vw,2.25rem)]' : 'text-h3'
          }`}
        >
          {s.title}
        </span>
        <ArrowRight
          size={big ? 26 : 22}
          aria-hidden="true"
          className="translate-y-1 text-primary-700 transition-transform duration-200 group-hover:translate-x-1"
        />
        <span className="col-span-2 mt-2 max-w-[52ch] text-[15px] leading-relaxed text-ink-700 md:text-base">
          {s.short}
        </span>
      </Link>
    </li>
  )
}

/**
 * Services as three groups, read like a credits list: Production leads at full
 * size with the big frame, Studios sits smaller, Digital closes as one line.
 */
export default function ServicesGrid() {
  const { data } = useData()
  const services = data.services
  const byId = Object.fromEntries(services.map((s) => [s.id, s]))
  const grouped = new Set(GROUPS.flatMap((g) => g.ids))
  const [production, studios] = GROUPS.map((g) => g.ids.map((id) => byId[id]).filter(Boolean))
  const digital = services.filter((s) => !grouped.has(s.id))
  const lead = production[0]

  return (
    <section className="bg-bone py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <h2 className="max-w-[18ch] text-h2">
          One crew, from the shoot to the stream.
        </h2>

        {/* Production: the lead group */}
        <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-12">
          {/* Real photo slot: production.jpg (send a real on-set photo) */}
          <Frame src={lead?.image} alt="" className="aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[30rem]" />
          <div className="lg:col-span-5">
            <h3 className="font-sans text-lg font-semibold tracking-normal text-primary-700">
              Production
            </h3>
            <ul className="mt-2">
              {production.map((s) => <Row key={s.id} s={s} size="lg" />)}
            </ul>
          </div>
        </div>

        {/* Studios: smaller, frame on the right */}
        <div className="mt-20 grid gap-10 md:mt-28 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <h3 className="font-sans text-lg font-semibold tracking-normal text-primary-700">
              Studios
            </h3>
            <ul className="mt-2">
              {studios.map((s) => <Row key={s.id} s={s} size="md" />)}
            </ul>
          </div>
          {/* Real photo slot: recording-studio.jpg (send a photo of the studio) */}
          <Frame
            src={studios[0]?.image}
            alt=""
            className="aspect-[16/10] lg:col-span-5 lg:col-start-8 lg:self-center"
          />
        </div>

        {/* Digital: last, one quiet line */}
        {digital.length > 0 && (
          <div className="mt-20 border-t border-cream-300 pt-8 md:mt-28">
            <p className="text-[15px] font-semibold text-ink-700">Also from our team</p>
            <ul className="mt-3 flex flex-wrap gap-x-10 gap-y-3">
              {digital.map((s) => (
                <li key={s.id}>
                  <Link
                    to={s.slug}
                    className="group inline-flex items-center gap-2 text-lg font-semibold text-ink-950 underline decoration-cream-300 decoration-2 underline-offset-[6px] transition-colors hover:text-primary-700 hover:decoration-primary-700"
                  >
                    {s.title}
                    <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}

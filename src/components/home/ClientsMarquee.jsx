import { useState } from 'react'
import { useData } from '../../context/DataContext'
import Marquee from '../common/Marquee'

/**
 * One client: logo in grey, its own colours on hover. Falls back to the
 * brand name if the logo is missing or fails to load.
 */
function ClientLogo({ c }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="flex h-24 items-center px-6 md:px-11">
      {c.logo && !failed ? (
        <img
          src={c.logo}
          alt={c.name}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-11 w-auto max-w-[8.5rem] object-contain opacity-50 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 md:h-12 md:max-w-[10rem]"
        />
      ) : (
        <span className="whitespace-nowrap text-sm font-semibold text-ink-700">{c.name}</span>
      )}
    </div>
  )
}

/** Single, quiet row of client logos directly under the showreel. */
export default function ClientsMarquee() {
  const { data } = useData()
  const clients = data.clients

  return (
    <section className="border-b border-cream-300 bg-cream-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 pt-8 md:flex-row md:items-center md:gap-10 md:px-8 md:py-2">
        <p className="shrink-0 text-[15px] font-semibold text-ink-700 md:w-44">
          Clients who&apos;ve hired our crew
        </p>
        <Marquee
          label="Client logos"
          items={clients}
          className="min-w-0 flex-1 [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]"
          renderItem={(c) => <ClientLogo c={c} />}
        />
      </div>
    </section>
  )
}

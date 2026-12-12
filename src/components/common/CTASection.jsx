import { useRef } from 'react'
import { Phone } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { telHref, waHref } from '../../lib/contactLinks'
import Button from './Button'

/**
 * Closing Burgundy field: the three ways to reach the crew.
 * (`image` is still accepted from older callers but no longer drawn.)
 */
export default function CTASection({
  title = 'Tell us what you’re shooting.',
  subtitle = 'Send the date, the place and what you need. We send a free quote within 24 hours.',
  beam = false,
}) {
  const { data } = useData()
  const contact = data.contact
  const beamRef = useRef(null)
  // Speed the beam up on hover by changing its playback rate: the light keeps its
  // place instead of jumping, as it would if the animation duration changed.
  const rate = (r) => beamRef.current?.getAnimations().forEach((a) => a.updatePlaybackRate(r))

  const body = (
      <div className={`mx-auto grid max-w-7xl gap-10 lg:grid-cols-12 lg:items-end ${beam ? 'px-6 py-14 md:px-14 md:py-20' : 'px-5 py-20 md:px-8 md:py-28'}`}>
        <div className="lg:col-span-7">
          <h2 className="max-w-[16ch] text-h2 !text-bone">
            {title}
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-primary-50">{subtitle}</p>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5 lg:items-end">
          <a
            href={telHref(contact)}
            className="inline-flex items-center gap-3 font-data text-[clamp(1.5rem,2.6vw,2.25rem)] text-bone underline decoration-bone/40 underline-offset-8 transition-colors hover:decoration-bone"
          >
            <Phone size={24} aria-hidden="true" />
            {contact.phone}
          </a>
          <div className="flex flex-wrap gap-3">
            <Button to="/contact" variant="white">Get a quote</Button>
            <Button href={waHref(contact)} variant="dark">
              WhatsApp us
            </Button>
          </div>
        </div>
      </div>
  )

  // Home only: the closing call as an Ink card with the one moving light on the site
  if (beam) {
    return (
      <section className="px-5 py-20 md:px-8 md:py-28">
        <div
          className="relative mx-auto max-w-7xl rounded-[3px] bg-ink-950"
          onPointerEnter={(e) => e.pointerType === 'mouse' && rate(1.6)}
          onPointerLeave={() => rate(1)}
        >
          <span ref={beamRef} aria-hidden="true" className="border-beam" />
          {body}
        </div>
      </section>
    )
  }
  return <section className="bg-primary-700">{body}</section>
}

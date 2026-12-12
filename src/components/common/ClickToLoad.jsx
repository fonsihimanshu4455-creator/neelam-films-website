import { useState } from 'react'
import { Play, MapPin } from 'lucide-react'
import { useConsent } from '../../lib/consent'

/**
 * Third-party embed (YouTube, Google Maps) that makes no request until the
 * visitor clicks. With `autoWithConsent`, it loads by itself once the visitor
 * has allowed "Embedded media" in the cookie settings.
 */
export default function ClickToLoad({ title, src, kind = 'video', note, autoWithConsent = false, className = '', iframeProps }) {
  const consent = useConsent()
  const [clicked, setClicked] = useState(false)
  const show = clicked || (autoWithConsent && consent?.media)
  const Icon = kind === 'map' ? MapPin : Play

  if (show) {
    return <iframe title={title} src={src} className={className} {...iframeProps} />
  }
  return (
    <div className={`${className} flex flex-col items-center justify-center gap-3 bg-ink-900 p-6 text-center`}>
      <button
        type="button"
        onClick={() => setClicked(true)}
        className="inline-flex min-h-[48px] items-center gap-2 rounded-[3px] bg-primary-700 px-5 font-title text-[15px] font-semibold text-bone transition-colors hover:bg-primary-800"
      >
        <Icon size={18} aria-hidden="true" />
        {kind === 'map' ? 'Load the map' : 'Play the showreel'}
      </button>
      <p className="max-w-[40ch] text-small text-cream-200">{note}</p>
    </div>
  )
}

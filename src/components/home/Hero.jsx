import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Volume2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import Button from '../common/Button'
import VideoModal from '../common/VideoModal'

// Footage runs on its own for this long before the words come in.
const WORDS_AFTER = 1.1
const EASE = [0.16, 1, 0.3, 1]

/**
 * Full-screen muted showreel; the headline arrives after the footage,
 * like an opening credit.
 *
 * NOTE: the background <iframe> must NOT sit inside any element with a CSS
 * transform (framer-motion included) or Chromium renders it black (audio only).
 */
export default function Hero() {
  const { data } = useData()
  const hero = data.hero
  const vid = hero.videoId
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [poster, setPoster] = useState(`https://i.ytimg.com/vi/${vid}/maxresdefault.jpg`)

  // 16:9 cover sizing: fills the screen edge-to-edge, cropping instead of letterboxing.
  const cover = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 'max(100vw, 177.78svh)',
    height: 'max(56.25vw, 100svh)',
    pointerEvents: 'none',
  }

  const words = hero.headline.split(' ')
  const rise = (i) =>
    reduce
      ? {}
      : {
          initial: { y: '108%' },
          animate: { y: 0 },
          transition: { duration: 0.9, delay: WORDS_AFTER + i * 0.07, ease: EASE },
        }
  const fade = (extra) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay: WORDS_AFTER + words.length * 0.07 + extra, ease: EASE },
        }

  return (
    <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-ink-950">
      {/* Poster first (also the whole picture when motion is reduced) */}
      <img
        src={poster}
        onError={() => setPoster(`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`)}
        alt=""
        aria-hidden="true"
        style={cover}
        className="object-cover"
      />
      {!reduce && (
        <div className="absolute inset-0 overflow-hidden">
          <iframe
            title="Neelam Films showreel (muted)"
            tabIndex={-1}
            aria-hidden="true"
            style={cover}
            src={`https://www.youtube.com/embed/${vid}?autoplay=1&mute=1&loop=1&controls=0&showinfo=0&modestbranding=1&rel=0&playsinline=1&disablekb=1&playlist=${vid}`}
            allow="autoplay; encrypted-media"
            frameBorder="0"
          />
        </div>
      )}

      {/* Scrim: only where the words sit (bottom), the rest of the frame stays clean */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(to top, rgba(18,10,13,0.92) 0%, rgba(18,10,13,0.66) 38%, rgba(18,10,13,0.3) 66%, rgba(18,10,13,0) 86%), linear-gradient(to right, rgba(18,10,13,0.55) 0%, rgba(18,10,13,0) 62%)',
        }}
      />

      {/* Clicking the footage opens it with sound */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => setOpen(true)}
        className="absolute inset-0 z-10 cursor-pointer"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
        <div className="mx-auto max-w-7xl px-5 pb-10 md:px-8 md:pb-14">
          <h1 className="max-w-[17ch] text-[clamp(2.9rem,8.4vw,6rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.01em] !text-bone">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.06em] align-top">
                <motion.span className="inline-block" {...rise(i)}>
                  {w}
                </motion.span>
                {i < words.length - 1 && ' '}
              </span>
            ))}
          </h1>

          <motion.p
            {...fade(0)}
            className="mt-5 max-w-[46ch] text-base leading-relaxed text-cream-200 md:text-lg"
          >
            {hero.subheadline}
          </motion.p>

          <motion.div {...fade(0.12)} className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3">
            <Button to={hero.primaryCta.link}>{hero.primaryCta.label}</Button>
            <Button variant="dark" onClick={() => setOpen(true)}>
              <Volume2 size={18} aria-hidden="true" />
              Play showreel with sound
            </Button>
          </motion.div>
        </div>
      </div>

      <VideoModal open={open} onClose={() => setOpen(false)} videoId={vid} title="Neelam Films showreel" />
    </section>
  )
}

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Volume2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import Button from '../common/Button'
import VideoModal from '../common/VideoModal'

// Letterbox opens, footage runs alone, then the words come in.
const BARS = 1.0
const WORDS_AFTER = 1.5
const EASE = [0.16, 1, 0.3, 1]

/** Camera-style running timecode (25 fps), counted from page load. */
function Timecode({ run }) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!run) return
    const start = performance.now()
    const id = setInterval(() => setT(performance.now() - start), 40)
    return () => clearInterval(id)
  }, [run])
  const f = Math.floor(t / 40)
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(Math.floor(f / 90000))}:${pad(Math.floor(f / 1500) % 60)}:${pad(Math.floor(f / 25) % 60)}:${pad(f % 25)}`
}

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
            src={`https://www.youtube.com/embed/${vid}?autoplay=1&mute=1&loop=1&controls=0&showinfo=0&modestbranding=1&rel=0&playsinline=1&disablekb=1&cc_load_policy=0&iv_load_policy=3&playlist=${vid}`}
            allow="autoplay; encrypted-media"
            frameBorder="0"
          />
        </div>
      )}

      {/* Soft focus over the footage: the reel has text slides of its own, so
          the background reads as moving light, not words. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [-webkit-backdrop-filter:blur(7px)] [backdrop-filter:blur(7px)]"
      />

      {/* Scrim: dims the footage overall (its own titles and captions recede) and goes
          near-solid behind the words on the left and bottom. */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(to right, rgba(18,10,13,0.9) 0%, rgba(18,10,13,0.72) 34%, rgba(18,10,13,0.25) 70%, rgba(18,10,13,0.1) 100%), linear-gradient(to top, rgba(18,10,13,0.95) 0%, rgba(18,10,13,0.5) 40%, rgba(18,10,13,0) 75%), rgba(18,10,13,0.35)',
        }}
      />

      {/* Opening: the letterbox bars part like a cinema screen (siblings of the
          iframe, never its ancestors, so the transform is safe). */}
      {!reduce && (
        <>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1/2 origin-top bg-ink-950"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0 }}
            transition={{ duration: BARS, delay: 0.25, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1/2 origin-bottom bg-ink-950"
            initial={{ scaleY: 1 }}
            animate={{ scaleY: 0 }}
            transition={{ duration: BARS, delay: 0.25, ease: [0.76, 0, 0.24, 1] }}
          />
        </>
      )}

      {/* Camera monitor marks: REC + running timecode, top right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-[104px] z-20 flex items-center gap-2.5 font-mono text-xs tracking-[0.12em] text-cream-200 md:right-8 md:text-sm"
      >
        <span className={`h-2 w-2 rounded-full bg-red-600 ${reduce ? '' : 'animate-pulse'}`} />
        <span>REC</span>
        <span className="tabular-nums text-gold-400">
          <Timecode run={!reduce} />
        </span>
      </div>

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
          <h1 className="max-w-[15ch] text-[clamp(3.1rem,9.6vw,7.75rem)] leading-[1] tracking-[-0.02em] !text-bone [text-shadow:0_2px_30px_rgba(18,10,13,0.55)]">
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
            className="mt-6 max-w-[46ch] border-l-2 border-gold-400 pl-4 text-base leading-relaxed text-cream-100 md:text-lg"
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

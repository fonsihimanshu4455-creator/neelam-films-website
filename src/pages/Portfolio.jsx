import { useState } from 'react'
import { Play, ArrowUpRight } from 'lucide-react'
import { useData } from '../context/DataContext'
import Seo from '../components/common/Seo'
import VideoModal from '../components/common/VideoModal'
import CTASection from '../components/common/CTASection'

/**
 * Work: the showreel, a link to our YouTube, and any projects added in
 * admin (Portfolio). With no projects yet, only the reel and the link show.
 */
export default function Portfolio() {
  const { data } = useData()
  const { hero, contact } = data
  const projects = data.portfolio.filter((p) => p.title)
  const [active, setActive] = useState(null)
  const youtube = contact.youtubeUrl || `https://www.youtube.com/watch?v=${hero.videoId}`

  return (
    <div className="bg-ink-950 pt-[84px]">
      <Seo
        title="Work — Neelam Films Showreel"
        description="Watch the Neelam Films showreel: films, live events and streaming by a Delhi production crew working since 1995."
        path="/portfolio"
      />

      <section className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <h1 className="text-[clamp(2.75rem,7vw,6rem)] font-extrabold uppercase leading-[0.9] !text-bone">Showreel</h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-cream-200">
          A cut of our films, events and streams. Project-by-project case studies are on the way.
        </p>

        <div className="relative mt-10 aspect-video w-full overflow-hidden bg-black">
          <iframe
            title="Neelam Films showreel"
            src={`https://www.youtube.com/embed/${hero.videoId}?rel=0&modestbranding=1`}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            className="absolute inset-0 h-full w-full"
          />
        </div>

        <a
          href={youtube}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center gap-2 text-lg font-semibold text-bone underline decoration-gold-400 decoration-2 underline-offset-[6px] hover:decoration-bone"
        >
          {contact.youtubeUrl ? 'More on our YouTube channel' : 'Watch on YouTube'}
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
      </section>

      {projects.length > 0 && (
        <section className="border-t border-bone/15">
          <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
            <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold uppercase leading-[0.95]">Projects</h2>
            <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => p.videoId && setActive(p)}
                    disabled={!p.videoId}
                    className="group block w-full text-left disabled:cursor-default"
                  >
                    <span className="relative block aspect-video overflow-hidden bg-night-800">
                      {p.image && (
                        <img
                          src={p.image}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                      {p.videoId && (
                        <span className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center bg-bone text-ink-950">
                          <Play size={18} fill="currentColor" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <span className="mt-4 block font-display text-2xl font-bold uppercase leading-tight text-bone">
                      {p.title}
                    </span>
                    <span className="mt-1 block text-[15px] text-cream-200">
                      {[p.client, p.category, p.year].filter(Boolean).join(', ')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CTASection />

      <VideoModal open={!!active} onClose={() => setActive(null)} videoId={active?.videoId} title={active?.title} />
    </div>
  )
}

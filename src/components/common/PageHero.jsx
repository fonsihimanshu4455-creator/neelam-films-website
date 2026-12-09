/**
 * Full-bleed inner-page hero: photo, bottom scrim, title.
 */
// `eyebrow` is accepted from older callers but not shown.
// eslint-disable-next-line no-unused-vars
export default function PageHero({ eyebrow, title, subtitle, image, children }) {
  return (
    <section className="relative flex min-h-[72vh] items-end pt-40 overflow-hidden bg-ink-950">
      {image && (
        <img src={image} alt="" aria-hidden="true" loading="eager" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/60 to-ink-950/30" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 md:px-8 md:pb-20">
        <div className="max-w-4xl">
          <h1 className="text-[clamp(2.75rem,7vw,6rem)] font-extrabold uppercase leading-[0.9] !text-bone">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-cream-200 sm:text-lg">{subtitle}</p>
          )}
          {children && <div className="mt-9">{children}</div>}
        </div>
      </div>
    </section>
  )
}

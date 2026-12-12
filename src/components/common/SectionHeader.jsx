/**
 * Section heading + optional subtitle. (`eyebrow` is accepted but not shown:
 * a label above every heading reads as template chrome.)
 * Colours follow the section: on a dark section the subtitle turns light (index.css).
 */
export default function SectionHeader({
  // eslint-disable-next-line no-unused-vars
  eyebrow,
  title,
  subtitle,
  align = 'center',
}) {
  const alignClass =
    align === 'left' ? 'text-left items-start' : 'text-center items-center mx-auto'

  return (
    <div
      className={`flex max-w-2xl flex-col gap-4 ${alignClass}`}
    >
      <h2
        className="section-title text-h2 text-ink-900"
      >
        {title}
      </h2>
      {subtitle && (
        <p className="section-sub text-body md:text-body-lg text-ink-700">
          {subtitle}
        </p>
      )}
    </div>
  )
}

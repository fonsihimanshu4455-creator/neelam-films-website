/**
 * Section heading + optional subtitle. (`eyebrow` is accepted but not shown:
 * a label above every heading reads as template chrome.)
 * Dark-theme by default; pass light={false} for use on white backgrounds.
 */
export default function SectionHeader({
  // eslint-disable-next-line no-unused-vars
  eyebrow,
  title,
  subtitle,
  align = 'center',
  light = false,
}) {
  const alignClass =
    align === 'left' ? 'text-left items-start' : 'text-center items-center mx-auto'

  return (
    <div
      className={`flex max-w-2xl flex-col gap-4 ${alignClass}`}
    >
      <h2
        className={`text-4xl font-extrabold uppercase leading-[0.95] md:text-6xl ${
          light ? 'text-ink-900' : 'text-ink-900'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`text-base md:text-lg ${light ? 'text-ink-700' : 'text-ink-700'}`}>
          {subtitle}
        </p>
      )}
    </div>
  )
}

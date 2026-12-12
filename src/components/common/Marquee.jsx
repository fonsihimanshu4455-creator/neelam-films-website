/**
 * Seamless horizontal loop of any items at one constant speed. The track is
 * rendered twice and slides by -50%, so it never jumps. Hover does not change
 * the speed. Reduced motion stops the loop (global CSS rule).
 */
export default function Marquee({ items = [], renderItem, className = '', label }) {
  return (
    <div className={`overflow-hidden ${className}`} aria-label={label} role={label ? 'region' : undefined}>
      <ul className="flex w-max animate-marquee">
        {[...items, ...items].map((item, i) => (
          <li key={i} aria-hidden={i >= items.length ? 'true' : undefined} className="shrink-0">
            {renderItem(item, i % items.length)}
          </li>
        ))}
      </ul>
    </div>
  )
}

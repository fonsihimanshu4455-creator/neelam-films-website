import { useRef } from 'react'

/**
 * Seamless horizontal loop of any items. The track is rendered twice and
 * slides by -50%, so it never jumps. While the pointer is over the strip the
 * loop eases down to `hoverRate` of its speed (playbackRate keeps the position,
 * so slowing never restarts it). Reduced motion stops the loop (global CSS rule).
 */
export default function Marquee({ items = [], renderItem, hoverRate = 0.5, className = '', label }) {
  const track = useRef(null)

  const setRate = (rate) => {
    const anim = track.current?.getAnimations?.()[0]
    if (anim?.updatePlaybackRate) anim.updatePlaybackRate(rate)
    else if (anim) anim.playbackRate = rate
  }

  return (
    <div
      className={`overflow-hidden ${className}`}
      onPointerEnter={() => setRate(hoverRate)}
      onPointerLeave={() => setRate(1)}
      aria-label={label}
      role={label ? 'region' : undefined}
    >
      <ul ref={track} className="flex w-max animate-marquee">
        {[...items, ...items].map((item, i) => (
          <li key={i} aria-hidden={i >= items.length ? 'true' : undefined} className="shrink-0">
            {renderItem(item, i % items.length)}
          </li>
        ))}
      </ul>
    </div>
  )
}

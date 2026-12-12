import { useState } from 'react'
import { useData } from '../../context/DataContext'
import Marquee from '../common/Marquee'

/**
 * One client: logo in grey, its own colours on hover. Falls back to the
 * brand name if the logo is missing or fails to load.
 */
// Optical sizing: measure the ink of each logo (ignoring transparent and
// white padding inside the file), crop to it, and give every logo about the
// same visual area. Wide wordmarks get shorter, square badges taller.
const AREA = 2400 // px² of ink per logo
const MIN_H = 18
const MAX_H = 54

function measureInk(img) {
  const s = Math.min(1, 400 / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.max(1, Math.round(img.naturalWidth * s))
  const h = Math.max(1, Math.round(img.naturalHeight * s))
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, w, h)
  const d = ctx.getImageData(0, 0, w, h).data
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const ink = d[i + 3] > 24 && d[i] + d[i + 1] + d[i + 2] < 720 // not transparent, not white
      if (ink) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
    }
  }
  if (x1 < 0) return null
  return { x: x0 / w, y: y0 / h, w: (x1 - x0 + 1) / w, h: (y1 - y0 + 1) / h }
}

function ClientLogo({ c }) {
  const [failed, setFailed] = useState(false)
  const [box, setBox] = useState(null) // { cw, ch, iw, ix, iy } in px

  const onLoad = (e) => {
    const img = e.currentTarget
    const nw = img.naturalWidth || 200
    const nh = img.naturalHeight || 100
    let ink = null
    try {
      ink = measureInk(img)
    } catch {
      // canvas unavailable: fall back to the whole file
    }
    ink = ink || { x: 0, y: 0, w: 1, h: 1 }
    const ratio = (ink.w * nw) / (ink.h * nh)
    const ch = Math.min(MAX_H, Math.max(MIN_H, Math.sqrt(AREA / ratio)))
    const cw = ch * ratio
    const iw = cw / ink.w // full image width so the inked part is cw wide
    setBox({ cw, ch, iw, ix: -ink.x * iw, iy: -ink.y * (iw * (nh / nw)) })
  }

  return (
    <div className="flex h-24 w-[9.5rem] items-center justify-center px-4 md:w-[11rem] md:px-6">
      {c.logo && !failed ? (
        <span
          className="logo-ink relative block overflow-hidden"
          style={box ? { width: box.cw, height: box.ch } : { width: 96, height: 40 }}
        >
          <img
            src={c.logo}
            alt={c.name}
            loading="lazy"
            onLoad={onLoad}
            onError={() => setFailed(true)}
            className={`absolute left-0 top-0 max-w-none ${box ? '' : 'h-full w-full object-contain'}`}
            style={box ? { width: box.iw, height: 'auto', transform: `translate(${box.ix}px, ${box.iy}px)` } : undefined}
          />
        </span>
      ) : (
        <span className="whitespace-nowrap text-sm font-semibold text-ink-700">{c.name}</span>
      )}
    </div>
  )
}

/** Single, quiet row of client logos directly under the showreel. */
export default function ClientsMarquee() {
  const { data } = useData()
  const clients = data.clients

  return (
    <section className="border-b border-cream-300 bg-cream-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 pt-8 md:flex-row md:items-center md:gap-10 md:px-8 md:py-2">
        <p className="shrink-0 text-[15px] font-semibold text-ink-700 md:w-44">
          Clients who&apos;ve hired our crew
        </p>
        <Marquee
          label="Client logos"
          items={clients}
          className="min-w-0 flex-1 [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]"
          renderItem={(c) => <ClientLogo c={c} />}
        />
      </div>
    </section>
  )
}

/*
  Ported to plain JavaScript from the ascii-logo component by radiumcoders, 23rd.dev
  (https://23rd.dev/r/ascii-logo.json, github.com/radiumcoders/23rd.dev).
  Changes for Neelam Films: multi-line text (the 5-letter cap is gone), Archivo letterforms,
  one fixed ink colour, cell size that follows the width, no image source and no theme watching.
*/
import { useEffect, useRef } from 'react'

const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*'
const EDGE_CHARSET = ".:;-=+*~'`,"
const SUPERSAMPLE = 4
const EDGE_WEIGHT = 0.5
const TEXT_FONT = '900 1px Archivo, "Archivo Fallback", "Arial Black", sans-serif'

const O = {
  fit: 0.9,
  threshold: 0.2,
  hoverRadius: 7,
  hoverPush: 2.6,
  hoverEase: 0.18,
  scatterRange: 16,
  scatterEase: 0.055,
  gravity: 0.14,
  bounce: 0.28,
  resetEase: 0.08,
  staggerFrames: 18,
}

// Smaller cells on a phone so the letters keep their shape.
const cellFor = (w) => (w < 640 ? { size: 4.5, gap: 0 } : { size: 7, gap: 1 })

const pick = (pool) => pool[Math.floor(Math.random() * pool.length)]
const charFor = (w) => (w < EDGE_WEIGHT ? pick(EDGE_CHARSET) : pick(DEFAULT_CHARSET))
const frameEase = (e, frames) => (frames <= 0 ? e : 1 - Math.pow(1 - e, frames))
function easeToward(c, x, y, e) {
  c.offsetX += (x - c.offsetX) * e
  c.offsetY += (y - c.offsetY) * e
}
function stagger(cells, max) {
  for (const c of cells) c.wait = Math.random() * max
}
function flingOffStage(cells, cols, rows) {
  for (const c of cells) {
    const side = Math.random()
    if (side < 0.5) {
      c.offsetX = (Math.random() * 2 - 1) * cols * 0.6
      c.offsetY = side < 0.25 ? -(c.row + Math.random() * rows) : rows + Math.random() * rows * 0.5
    } else {
      c.offsetX = side < 0.75 ? -(c.col + Math.random() * cols) : cols + Math.random() * cols * 0.5
      c.offsetY = (Math.random() * 2 - 1) * rows * 0.6
    }
    c.spin = (Math.random() * 2 - 1) * Math.PI
    c.spinSpeed = 0
    c.fallSpeed = 0
  }
}

function createAsciiLogo(root, canvas, { lines, color }) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  let raf = 0
  let running = true
  let last = performance.now()
  let gridCols = 0
  let gridRows = 0
  let cells = []
  let phase = 'logo'
  let lastKey = ''
  let assembled = false
  let lastW = -1
  let lastH = -1
  let lastDpr = -1
  const cursor = { x: -999, y: -999 }
  const glyphFont = getComputedStyle(root).fontFamily

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduce = mq.matches
  const onReduce = () => (reduce = mq.matches)
  mq.addEventListener('change', onReduce)

  const step = () => {
    const c = cellFor(root.clientWidth)
    return c.size + c.gap
  }

  const sizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = root.clientWidth
    const h = root.clientHeight
    if (w <= 0 || h <= 0) return { w: 0, h: 0 }
    if (w === lastW && h === lastH && dpr === lastDpr) return { w, h }
    lastW = w
    lastH = h
    lastDpr = dpr
    canvas.width = Math.max(1, Math.floor(w * dpr))
    canvas.height = Math.max(1, Math.floor(h * dpr))
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    return { w, h }
  }

  // Paints the words, one per line, onto a sampler SUPERSAMPLE times finer than the grid.
  const sampleText = (s, sw, sh) => {
    s.fillStyle = '#000'
    s.fillRect(0, 0, sw, sh)
    s.fillStyle = '#fff'
    s.textAlign = 'center'
    s.textBaseline = 'middle'
    const lead = 1.15
    let size = (sh * O.fit) / (lines.length * lead)
    s.font = TEXT_FONT.replace('1px', `${size}px`)
    // A little tracking keeps neighbouring letters from fusing once the strokes are fattened.
    s.letterSpacing = `${Math.round(size * 0.08)}px`
    const widest = Math.max(...lines.map((l) => s.measureText(l).width))
    if (widest > sw * O.fit) {
      size *= (sw * O.fit) / widest
      s.font = TEXT_FONT.replace('1px', `${size}px`)
      s.letterSpacing = `${Math.round(size * 0.08)}px`
    }
    s.strokeStyle = '#fff'
    s.lineJoin = 'round'
    s.lineWidth = SUPERSAMPLE * 0.9
    lines.forEach((line, i) => {
      const y = sh / 2 + (i - (lines.length - 1) / 2) * size * lead + size * 0.04
      s.fillText(line, sw / 2, y)
      s.strokeText(line, sw / 2, y)
    })
  }

  const buildCells = (data, cols, rows) => {
    const px = data.data
    const sw = cols * SUPERSAMPLE
    const block = SUPERSAMPLE * SUPERSAMPLE
    const next = []
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        let sum = 0
        for (let sy = 0; sy < SUPERSAMPLE; sy++) {
          for (let sx = 0; sx < SUPERSAMPLE; sx++) {
            const i = ((row * SUPERSAMPLE + sy) * sw + col * SUPERSAMPLE + sx) * 4
            sum += ((px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) / 255) * (px[i + 3] / 255)
          }
        }
        const weight = sum / block
        if (weight < O.threshold) continue
        next.push({ col, row, char: charFor(weight), weight, offsetX: 0, offsetY: 0, scatterX: 0, scatterY: 0, fallSpeed: 0, landing: 0, spin: 0, spinSpeed: 0, flash: 0, wait: 0 })
      }
    }
    return next
  }

  const gridKey = () => {
    const w = root.clientWidth
    const h = root.clientHeight
    if (w <= 0 || h <= 0) return ''
    const st = step()
    return `${Math.floor(w / st)}|${Math.floor(h / st)}`
  }

  const rebuild = () => {
    const { w, h } = sizeCanvas()
    if (w <= 0 || h <= 0) return
    const key = gridKey()
    if (!key || key === lastKey) return
    lastKey = key
    const st = step()
    const cols = Math.max(1, Math.floor(w / st))
    const rows = Math.max(1, Math.floor(h / st))
    const sampler = document.createElement('canvas')
    sampler.width = cols * SUPERSAMPLE
    sampler.height = rows * SUPERSAMPLE
    const s = sampler.getContext('2d', { willReadFrequently: true })
    if (!s) return
    sampleText(s, sampler.width, sampler.height)
    cells = buildCells(s.getImageData(0, 0, sampler.width, sampler.height), cols, rows)
    gridCols = cols
    gridRows = rows
    cursor.x = -999
    cursor.y = -999
    // The fly-in plays once, on first build, not on every resize.
    if (!assembled && !reduce && cells.length > 0) {
      flingOffStage(cells, cols, rows)
      stagger(cells, O.staggerFrames * 2)
      phase = 'returning'
    } else {
      phase = 'logo'
    }
    assembled = true
  }

  const cyclePhase = () => {
    if (reduce || cells.length === 0) return
    if (phase === 'logo') {
      for (const c of cells) {
        const floor = Math.max(0, gridRows - 1 - c.row)
        c.scatterX = (Math.random() * 2 - 1) * O.scatterRange
        c.scatterY = Math.min((Math.random() * 2 - 1) * O.scatterRange, floor * 0.72)
        c.fallSpeed = 0
        c.spinSpeed = (Math.random() * 2 - 1) * 0.05
      }
      stagger(cells, O.staggerFrames)
      phase = 'scattered'
    } else if (phase === 'scattered') {
      // Glyphs heap up column by column, lowest first, so the drop ends in drifts.
      const pile = new Array(Math.max(1, gridCols)).fill(0)
      const order = [...cells].sort((a, b) => b.row + b.offsetY - (a.row + a.offsetY))
      for (const c of order) {
        const col = Math.min(gridCols - 1, Math.max(0, Math.round(c.col + c.offsetX)))
        const stack = pile[col]++
        c.landing = Math.max(-c.row, gridRows - 1 - stack - c.row)
        c.fallSpeed = 0
        c.spinSpeed = (Math.random() * 2 - 1) * 0.22
      }
      phase = 'fallen'
    } else if (phase === 'fallen') {
      stagger(cells, O.staggerFrames)
      phase = 'returning'
    }
  }

  const update = (frames) => {
    let home = phase === 'returning'
    for (const c of cells) {
      if (c.flash > 0) c.flash = Math.max(0, c.flash - 0.06 * frames)
      if (c.wait > 0) {
        c.wait -= frames
        if (phase === 'returning') home = false
        continue
      }
      if (reduce) {
        c.offsetX = c.offsetY = c.spin = 0
        continue
      }
      if (phase === 'scattered') {
        easeToward(c, c.scatterX, c.scatterY, frameEase(O.scatterEase, frames))
        c.spin += c.spinSpeed * frames
        c.spinSpeed *= Math.pow(0.97, frames)
        continue
      }
      if (phase === 'fallen') {
        c.fallSpeed += O.gravity * frames
        c.offsetY += c.fallSpeed * frames
        c.spin += c.spinSpeed * frames
        if (c.offsetY >= c.landing) {
          c.offsetY = c.landing
          c.fallSpeed *= -O.bounce
          if (Math.abs(c.fallSpeed) < 0.12) c.fallSpeed = 0
          c.spinSpeed *= 0.35
          if (c.fallSpeed === 0) {
            c.spinSpeed = 0
            const rest = Math.round(c.spin / (Math.PI / 2)) * (Math.PI / 2)
            c.spin += (rest - c.spin) * frameEase(0.3, frames)
          }
        }
        continue
      }
      if (phase === 'returning') {
        easeToward(c, 0, 0, frameEase(O.resetEase, frames))
        c.spin += -c.spin * frameEase(O.resetEase, frames)
        if (Math.abs(c.offsetX) > 0.04 || Math.abs(c.offsetY) > 0.04 || Math.abs(c.spin) > 0.01) home = false
        continue
      }
      const dx = c.col - cursor.x
      const dy = c.row - cursor.y
      const dist = Math.hypot(dx, dy)
      if (dist < O.hoverRadius) {
        const push = (1 - dist / O.hoverRadius) * O.hoverPush
        const e = frameEase(O.hoverEase, frames)
        if (dist < 0.0001) easeToward(c, push, 0, e)
        else easeToward(c, (dx / dist) * push, (dy / dist) * push, e)
        if (Math.random() < 0.06 * frames) {
          c.char = charFor(c.weight)
          c.flash = 1
        }
      } else {
        easeToward(c, 0, 0, frameEase(O.hoverEase, frames))
      }
    }
    if (home) {
      for (const c of cells) c.offsetX = c.offsetY = c.spin = 0
      phase = 'logo'
    }
  }

  const draw = () => {
    const { size } = cellFor(root.clientWidth)
    const st = step()
    ctx.clearRect(0, 0, root.clientWidth, root.clientHeight)
    ctx.font = `${size}px ${glyphFont}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    for (const c of cells) {
      const x = (c.col + c.offsetX) * st + st * 0.5
      const y = (c.row + c.offsetY) * st + st * 0.5
      ctx.globalAlpha = Math.min(1, 0.4 + 0.6 * Math.min(1, c.weight / 0.85) + c.flash * 0.6)
      if (Math.abs(c.spin) > 0.001) {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(c.spin)
        ctx.fillText(c.char, 0, 0)
        ctx.restore()
      } else {
        ctx.fillText(c.char, x, y)
      }
    }
    ctx.globalAlpha = 1
  }

  const tick = (now) => {
    if (!running) return
    const frames = Math.min((now - last) / 1000, 0.05) * 60
    last = now
    if (gridKey() !== lastKey) rebuild()
    update(reduce ? 0 : frames)
    draw()
    raf = requestAnimationFrame(tick)
  }

  const onPointerMove = (e) => {
    const r = root.getBoundingClientRect()
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
    const st = step()
    cursor.x = inside ? (e.clientX - r.left) / st : -999
    cursor.y = inside ? (e.clientY - r.top) / st : -999
  }
  const onPointerLeave = () => {
    cursor.x = cursor.y = -999
  }
  const onPointerDown = (e) => {
    if (e.button === 0) cyclePhase()
  }
  const onKeyDown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    cyclePhase()
  }

  // Wait for Archivo so the sampler draws the brand letterforms, not the fallback.
  document.fonts?.load(TEXT_FONT.replace('1px', '40px')).finally(() => {
    if (running) {
      lastKey = ''
      rebuild()
    }
  })
  raf = requestAnimationFrame(tick)

  const ro = new ResizeObserver(() => {
    if (root.clientWidth === lastW && root.clientHeight === lastH) return
    lastKey = ''
    rebuild()
    if (running) draw()
  })
  ro.observe(root)

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  root.addEventListener('pointerleave', onPointerLeave, { passive: true })
  root.addEventListener('pointerdown', onPointerDown)
  root.addEventListener('keydown', onKeyDown)

  return () => {
    running = false
    cancelAnimationFrame(raf)
    ro.disconnect()
    mq.removeEventListener('change', onReduce)
    window.removeEventListener('pointermove', onPointerMove)
    root.removeEventListener('pointerleave', onPointerLeave)
    root.removeEventListener('pointerdown', onPointerDown)
    root.removeEventListener('keydown', onKeyDown)
  }
}

/** Interactive ASCII wordmark: assembles on load, shoves away from the cursor, click or Enter to scatter, drop and rebuild. */
export default function AsciiLogo({ lines, label, color = '#7a0e2c', className = '' }) {
  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const key = lines.join('\n')

  useEffect(() => {
    if (!rootRef.current || !canvasRef.current) return
    return createAsciiLogo(rootRef.current, canvasRef.current, { lines: key.split('\n'), color }) ?? undefined
  }, [key, color])

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={label}
      tabIndex={0}
      className={`relative w-full cursor-pointer touch-manipulation overflow-hidden font-data ${className}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block" />
    </div>
  )
}

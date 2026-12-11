import { useEffect, useRef, useState } from 'react'
import { markCurtainSeen } from './curtainGate'

/**
 * Burgundy velvet curtain over the hero, drawn with three.js and removed when
 * it has opened. The hero underneath is ordinary HTML and is never hidden by it:
 * any failure simply removes the curtain.
 */
export default function Curtain({ onOpen, onDone }) {
  const host = useRef(null)
  const [ready, setReady] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    markCurtainSeen()
    let play
    let cancelled = false
    let startTimer
    const finish = () => {
      onOpen()
      onDone()
    }
    let rushed = false
    const hurry = () => (play ? play.hurry() : (rushed = true))
    const mountedAt = performance.now()
    // Don't hold the hero back on a slow connection.
    const giveUp = setTimeout(() => !play && ((cancelled = true), finish()), 2500)

    import('./curtainScene.js')
      .then(({ playCurtain }) => {
        if (cancelled) return
        clearTimeout(giveUp)
        play = playCurtain(host.current, {
          phone: window.matchMedia('(max-width: 767px)').matches,
          onStart: onOpen,
          onExit: () => setLeaving(true),
        })
        setReady(true)
        if (rushed) play.hurry()
        else startTimer = setTimeout(play.start, Math.max(0, 500 - (performance.now() - mountedAt)))
        play.done.then(onDone)
      })
      .catch(() => !cancelled && finish())

    window.addEventListener('pointerdown', hurry, { capture: true })
    window.addEventListener('keydown', hurry, { capture: true })
    return () => {
      cancelled = true
      clearTimeout(giveUp)
      clearTimeout(startTimer)
      window.removeEventListener('pointerdown', hurry, { capture: true })
      window.removeEventListener('keydown', hurry, { capture: true })
      play?.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={host}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[60]"
      // Until WebGL has drawn its first frame, a flat stand-in keeps the stage closed.
      style={ready ? undefined : { background: 'repeating-linear-gradient(90deg,#4a0718 0,#7a0e2c 40px,#4a0718 80px)' }}
    >
      <div
        className="absolute inset-x-0 top-0 z-10 h-[5px] bg-[#d4a24b] transition-transform duration-500 ease-in-out"
        style={leaving ? { transform: 'translateY(-110%)' } : undefined}
      />
    </div>
  )
}

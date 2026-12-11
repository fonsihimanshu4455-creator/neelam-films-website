const SEEN = 'nf_curtain_seen'

/** Play the curtain only once per session, and only where it will run smoothly. */
export function wantCurtain() {
  try {
    if (sessionStorage.getItem(SEEN)) return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    if (navigator.connection?.saveData) return false
    if ((navigator.hardwareConcurrency || 0) <= 4) return false
    return !!window.WebGLRenderingContext
  } catch {
    return false
  }
}

export function markCurtainSeen() {
  try {
    sessionStorage.setItem(SEEN, '1')
  } catch {
    /* private mode: it may play again, that's all */
  }
}

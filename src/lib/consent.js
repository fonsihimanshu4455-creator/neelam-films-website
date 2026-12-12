import { useEffect, useState } from 'react'

// Reads the choice made in /consent.js (loaded in index.html). null = not chosen yet.
const read = () => (typeof window !== 'undefined' && window.nfConsent?.get()) || null

export function useConsent() {
  const [c, setC] = useState(read)
  useEffect(() => {
    const on = () => setC(read())
    window.addEventListener('nf-consent', on)
    return () => window.removeEventListener('nf-consent', on)
  }, [])
  return c
}

export const consentVersion = () => (typeof window !== 'undefined' && window.nfConsent?.version) || '1.0'
export const allowMedia = () => window.nfConsent?.allow('media')
export const openCookieSettings = () => window.nfConsent?.open()

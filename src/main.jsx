import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Fade out the instant loading screen as soon as React has painted the page.
// (It used to wait for window load, i.e. every image, font and ad script,
// which held the first real paint back by seconds on phones.)
;(() => {
  const loader = document.getElementById('app-loader')
  if (!loader) return
  const MIN_MS = 300 // long enough not to flash
  const hide = () => {
    const wait = Math.max(0, MIN_MS - performance.now())
    setTimeout(() => {
      loader.classList.add('hide')
      setTimeout(() => loader.remove(), 350)
    }, wait)
  }
  requestAnimationFrame(() => requestAnimationFrame(hide))
})()

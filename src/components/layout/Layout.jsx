import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import WhatsAppButton from './WhatsAppButton'
import NeelamLoader from '../common/NeelamLoader'

/**
 * Public site shell: navbar + outlet + footer.
 *
 * The page uses a pure-CSS fade-in (keyed by pathname). Unlike a JS/opacity
 * animation, a CSS keyframe can never leave the page stuck at opacity:0 — the
 * element's resting state is always fully visible, so pages never go blank.
 */
export default function Layout() {
  const location = useLocation()

  return (
    <div className="site relative flex min-h-screen flex-col bg-bone text-white">
      <NeelamLoader />
      <Navbar />
      <main className="flex-1">
        <div key={location.pathname} className="page-fade">
          {/* Page chunks load here, so the navbar and footer stay put while they arrive */}
          <Suspense fallback={<div className="min-h-screen" />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  )
}

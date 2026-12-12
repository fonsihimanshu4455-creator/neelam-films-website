import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown } from 'lucide-react'
import { useData } from '../../context/DataContext'
import Button from '../common/Button'
import Logo from '../common/Logo'

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Work', to: '/portfolio' },
]

/** Nav label with a Burgundy underline that draws in on hover. */
function NavLabel({ children }) {
  return (
    <span className="relative inline-block py-1">
      {children}
      <span className="pointer-events-none absolute -bottom-0.5 left-0 h-[2px] w-full origin-left scale-x-0 bg-primary-700 transition-transform duration-200 ease-out group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
    </span>
  )
}

export default function Navbar() {
  const { data } = useData()
  const services = data.services
  const [open, setOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
    setServicesOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const linkClass = ({ isActive }) =>
    `group text-[15px] font-semibold transition-colors hover:text-primary-700 ${
      isActive ? 'text-primary-700' : 'text-ink-900'
    }`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? 'border-b border-cream-300 bg-bone' : 'border-b border-transparent bg-bone'
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-[84px] max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo className="h-[76px] w-auto" />

        {/* Desktop nav */}
        <div className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              <NavLabel>{l.label}</NavLabel>
            </NavLink>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button aria-expanded={servicesOpen} className="group flex items-center gap-1 text-[15px] font-semibold text-ink-900 transition-colors hover:text-primary-700">
              <NavLabel>Services</NavLabel>
              <ChevronDown size={15} className={`transition ${servicesOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {servicesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-1/2 top-full w-72 -translate-x-1/2 pt-4"
                >
                  <div className="overflow-hidden rounded-[4px] border border-cream-300 bg-cream-50 p-2 shadow-[0_12px_32px_-12px_rgba(18,10,13,0.25)]">
                    {services.map((s) => (
                      <Link
                        key={s.id}
                        to={s.slug}
                        className="flex items-center justify-between rounded-[3px] px-4 py-2.5 text-[15px] text-ink-700 transition hover:bg-cream-100 hover:text-primary-700"
                      >
                        {s.title}
                        <ChevronDown size={14} className="-rotate-90 opacity-40" />
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/blog" className={linkClass}><NavLabel>Blog</NavLabel></NavLink>
          <NavLink to="/contact" className={linkClass}><NavLabel>Contact</NavLabel></NavLink>
        </div>

        <div className="hidden lg:block">
          <Button to="/contact">Get a quote</Button>
        </div>

        <button
          className="flex h-11 w-11 items-center justify-center text-ink-900 lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-cream-300 bg-cream-50 lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-5">
              {NAV_LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} className="rounded-[3px] px-3 py-2.5 font-medium text-ink-900 hover:bg-cream-100">
                  {l.label}
                </NavLink>
              ))}
              <button
                onClick={() => setServicesOpen((s) => !s)}
                className="flex items-center justify-between rounded-[3px] px-3 py-2.5 font-medium text-ink-900 hover:bg-cream-100"
              >
                Services
                <ChevronDown size={16} className={servicesOpen ? 'rotate-180' : ''} />
              </button>
              <AnimatePresence>
                {servicesOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden pl-4"
                  >
                    {services.map((s) => (
                      <Link key={s.id} to={s.slug} className="block rounded-[3px] px-3 py-2 text-sm text-ink-700 hover:bg-cream-100 hover:text-primary-700">
                        {s.title}
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
              <NavLink to="/blog" className="rounded-[3px] px-3 py-2.5 font-medium text-ink-900 hover:bg-cream-100">Blog</NavLink>
              <NavLink to="/contact" className="rounded-[3px] px-3 py-2.5 font-medium text-ink-900 hover:bg-cream-100">Contact</NavLink>
              <Button to="/contact" className="mt-2 w-full">Get a quote</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

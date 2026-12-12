import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail } from 'lucide-react'
import { useData } from '../../context/DataContext'
import ContactLink from '../common/ContactLink'
import { mailHref, mapHref, telHref, waHref } from '../../lib/contactLinks'
import Logo from '../common/Logo'

/* ---- Brand social logos (inline SVG, crisp at any size) ---- */
const InstagramLogo = () => (
  <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
    <defs>
      <radialGradient id="nf-ig" cx="28%" cy="100%" r="130%">
        <stop offset="0" stopColor="#FFD776" />
        <stop offset="0.35" stopColor="#F3736B" />
        <stop offset="0.6" stopColor="#D4258E" />
        <stop offset="0.9" stopColor="#6E2AC2" />
      </radialGradient>
    </defs>
    <rect width="48" height="48" rx="12" fill="url(#nf-ig)" />
    <rect x="14" y="14" width="20" height="20" rx="6" fill="none" stroke="#fff" strokeWidth="2.6" />
    <circle cx="24" cy="24" r="5.2" fill="none" stroke="#fff" strokeWidth="2.6" />
    <circle cx="32" cy="16" r="1.9" fill="#fff" />
  </svg>
)

const WhatsAppLogo = () => (
  <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
    <rect width="48" height="48" rx="12" fill="#25D366" />
    <path
      fill="#fff"
      transform="translate(11 11) scale(1.083)"
      d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"
    />
  </svg>
)

const GmailLogo = () => (
  <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
    <rect width="48" height="48" rx="12" fill="#fff" stroke="#eae1d4" />
    <g transform="translate(5 7) scale(0.8)">
      <path fill="#4caf50" d="M45,16.2l-5,2.75l-5,4.75L35,40h7c1.657,0,3-1.343,3-3V16.2z" />
      <path fill="#1e88e5" d="M3,16.2l3.614,1.71L13,23.7V40H6c-1.657,0-3-1.343-3-3V16.2z" />
      <polygon fill="#e53935" points="35,11.2 24,19.45 13,11.2 12,17 13,23.7 24,31.95 35,23.7 36,17" />
      <path fill="#c62828" d="M3,12.298V16.2l10,7.5V11.2L9.876,8.859C9.132,8.301,8.228,8,7.298,8h0 C4.924,8,3,9.924,3,12.298z" />
      <path fill="#fbc02d" d="M45,12.298V16.2l-10,7.5V11.2l3.124-2.341C38.868,8.301,39.772,8,40.702,8h0 C43.076,8,45,9.924,45,12.298z" />
    </g>
  </svg>
)

export default function Footer() {
  const { data } = useData()
  const { contact, services } = data

  const socials = [
    { Logo: InstagramLogo, href: contact.instagramUrl, label: 'Instagram' },
    { Logo: WhatsAppLogo, href: waHref(contact), label: 'WhatsApp' },
    { Logo: GmailLogo, href: mailHref(contact), label: 'Email' },
  ]

  return (
    <footer className="border-t border-cream-300 bg-bone text-ink-700">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 md:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo className="h-28 w-auto" />
          <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed">
            Production house and live-event crew in Delhi since 1995.
          </p>
          <ul className="mt-6 flex gap-3">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="block rounded-[3px] transition-transform hover:-translate-y-0.5"
                >
                  <s.Logo />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer" className="lg:col-span-2">
          <h2 className="font-title text-[15px] font-semibold tracking-normal text-ink-950">Explore</h2>
          <ul className="mt-4 space-y-3 text-[15px]">
            {[
              { label: 'Home', to: '/' },
              { label: 'About us', to: '/about' },
              { label: 'Work', to: '/portfolio' },
              { label: 'Blog', to: '/blog' },
              { label: 'Contact', to: '/contact' },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="transition-colors hover:text-primary-700">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="font-title text-[15px] font-semibold tracking-normal text-ink-950">Services</h2>
          <ul className="mt-4 space-y-3 text-[15px]">
            {services.map((s) => (
              <li key={s.id}>
                <Link to={s.slug} className="transition-colors hover:text-primary-700">{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="font-title text-[15px] font-semibold tracking-normal text-ink-950">Studio &amp; office</h2>
          <ul className="mt-4 space-y-4 text-[15px]">
            <li className="flex gap-3">
              <MapPin size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-primary-700" />
              <ContactLink href={mapHref(contact)} className="font-data text-small leading-relaxed">{contact.address}</ContactLink>
            </li>
            <li className="flex gap-3">
              <Phone size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-primary-700" />
              <ContactLink href={telHref(contact)} className="font-data">{contact.phone}</ContactLink>
            </li>
            <li className="flex gap-3">
              <Mail size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-primary-700" />
              <ContactLink href={mailHref(contact)} className="break-all">{contact.email}</ContactLink>
            </li>
            {contact.hours && <li className="pl-[30px] font-data text-small">{contact.hours}</li>}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-5 py-6 text-sm md:px-8">
          <p>© {new Date().getFullYear()} Neelam Films. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {[
              { label: 'Privacy Policy', to: '/privacy' },
              { label: 'Terms', to: '/terms' },
              { label: 'Refund & Cancellation', to: '/refund-cancellation' },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-primary-700 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                data-cookie-settings
                className="inline-flex min-h-[44px] items-center underline-offset-4 hover:text-primary-700 hover:underline"
              >
                Cookie settings
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

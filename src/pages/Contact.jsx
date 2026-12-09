import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useData } from '../context/DataContext'
import Seo from '../components/common/Seo'
import Faq from '../components/common/Faq'
import { faqSchema } from '../lib/faqSchema'

const FAQS = [
  {
    q: 'How soon will I hear back?',
    a: 'Within 24 hours, usually the same day. If you turn on "Reply on WhatsApp", we answer there; otherwise we call you on the number you give.',
  },
  {
    q: 'What should I tell you to get a quote?',
    a: 'The service you need, the date, the city or venue, and how long the shoot or event runs. A budget range and a reference video help us suggest the right setup, but both are optional.',
  },
  {
    q: 'Is the quote free?',
    a: 'Yes. You get an itemised quote in writing before anything is booked, with no obligation.',
  },
  {
    q: 'How do I confirm a booking?',
    a: 'A booking is confirmed with an advance. The balance is settled as per the milestones we agree in writing before we start.',
  },
  {
    q: 'Can I visit the studio?',
    a: 'Yes. Call or WhatsApp us first to fix a time, and use "Get directions" on this page to reach our Mayur Vihar office.',
  },
]

// Same Google Apps Script endpoint used by the landing pages → logs to the "Leads" sheet.
// The payload keeps the same seven keys; the new answers travel inside `message`,
// so the sheet and the script need no new columns.
const SHEET_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyfg6fbi_k9mB1cOA6SgAWI1T-qHb8Fdw996LB8iFmVuGnhsuGPEg6aFS67qzOka6teuA/exec'

const STEPS = ['What you need', 'When and where', 'About you']
const TITLES = ['What do you need?', 'When and where?', 'Who should we reply to?']
const BUDGETS = ['Under ₹50k', '₹50k – 2L', '₹2L – 5L', '₹5L+', 'Not sure yet']

const INITIAL = {
  services: [],
  date: '',
  place: '',
  scale: '',
  budget: '',
  name: '',
  phone: '',
  whatsapp: true,
  email: '',
  message: '',
  link: '',
}

const today = () => new Date().toISOString().slice(0, 10)

/** Returns { field: message } for the fields of one step. */
function validate(step, f) {
  const e = {}
  if (step === 0 && f.services.length === 0) e.services = 'Pick at least one service.'
  if (step === 1 && f.date && f.date < today()) e.date = 'This date has passed. Pick today or a later date.'
  if (step === 2) {
    if (f.name.trim().length < 2) e.name = 'Please write your name.'
    if (f.phone.replace(/\D/g, '').length !== 10) e.phone = 'Enter a 10-digit mobile number, without +91.'
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'This email looks incomplete.'
    if (f.link && !/^https?:\/\/\S+\.\S+/.test(f.link)) e.link = 'Paste the full link, starting with https://'
  }
  return e
}

/** One readable line of answers, for the sheet's message column. */
function summary(f) {
  return [
    f.date && `Date: ${f.date}`,
    f.place && `City/venue: ${f.place}`,
    f.scale && `Duration/guests: ${f.scale}`,
    f.budget && `Budget: ${f.budget}`,
    `Reply on WhatsApp: ${f.whatsapp ? 'Yes' : 'No'}`,
    f.link && `Reference: ${f.link}`,
    f.message && `Message: ${f.message}`,
  ]
    .filter(Boolean)
    .join(' | ')
}

export default function Contact() {
  const { data } = useData()
  const { contact, services } = data
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [searchParams] = useSearchParams()

  // Pre-fill from URL params (a pricing package "Book now" or a service page CTA)
  const [form, setForm] = useState(() => {
    const pre = searchParams.get('service')
    return { ...INITIAL, services: pre ? [pre] : [], message: searchParams.get('message') || '' }
  })
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  // After a step change, focus the new heading as soon as it mounts (it mounts
  // after the exit animation), so keyboard and screen-reader users land on it.
  const moved = useRef(false)
  const headingRef = (el) => {
    if (el && moved.current) {
      moved.current = false
      el.focus()
    }
  }
  const go = (n) => {
    moved.current = true
    setStep(n)
  }

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }
  const toggleService = (title) =>
    set('services', form.services.includes(title) ? form.services.filter((s) => s !== title) : [...form.services, title])

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const e = validate(step, form)
    setErrors(e)
    if (Object.keys(e).length) return
    if (step < 2) {
      go(step + 1)
      return
    }

    setSending(true)
    const payload = {
      name: form.name.trim(),
      phone: `+91 ${form.phone.replace(/\D/g, '')}`,
      email: form.email.trim(),
      eventType: form.services.join(', ') || 'General Enquiry',
      message: summary(form),
      source: 'Website Contact Form',
      timestamp: new Date().toISOString(),
    }

    try {
      await fetch(SHEET_ENDPOINT, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } catch {
      // no-cors: we can't read the response; treat submission as sent
    }

    // Meta Pixel lead, the same event the landing pages send
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: 'Website Contact Lead', content_category: payload.eventType })
    }

    setSending(false)
    moved.current = true
    setSent(true)
    // Then the thank-you page (this URL is tracked as a lead in Google Ads)
    setTimeout(() => navigate('/thank-you'), 1400)
  }

  const slide = reduce
    ? {}
    : {
        initial: { opacity: 0, x: 24 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -24 },
        transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
      }

  // Service titles from admin data; a pre-filled value that isn't one of them still shows as a chip
  const titles = [...services.map((s) => s.title), 'Other']
  const serviceOptions = [...form.services.filter((s) => !titles.includes(s)), ...titles]

  return (
    <>
      <Seo
        title="Contact Neelam Films — Delhi Production & Live Events | Get a Free Quote"
        description="Get a free quote from Neelam Films, Delhi. Call +91 99990 00873 or WhatsApp us for film production, live events, streaming, recording studio & equipment rental."
        path="/contact"
        schema={faqSchema(FAQS)}
      />

      {/* Compact top: headline and three direct routes */}
      <section className="bg-ink-950 px-5 pb-12 pt-[132px] md:px-8 md:pb-16 md:pt-[148px]">
        <div className="mx-auto max-w-7xl">
          <h1 className="max-w-[16ch] text-display-sm !text-bone">Tell us what you’re shooting.</h1>
          <p className="mt-5 max-w-[52ch] text-body-lg text-cream-200">
            Call, message or fill the short form. We reply within 24 hours with a free quote.
          </p>
          <ul className="mt-9 grid gap-3 sm:grid-cols-3">
            <QuickRoute icon={Phone} label="Call" value={contact.phone} href={`tel:+${contact.phoneRaw}`} mono />
            <QuickRoute
              icon={MessageCircle}
              label="WhatsApp"
              value="Chat now"
              href={`https://wa.me/${contact.whatsapp}?text=Hi%20Neelam%20Films`}
              external
            />
            <QuickRoute icon={Mail} label="Email" value={contact.email} href={`mailto:${contact.email}`} />
          </ul>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
          {/* Guided form */}
          <div>
            {sent ? (
              <div role="status" className="border-t-2 border-primary-700 pt-8">
                <CheckCircle2 size={40} className="text-primary-700" aria-hidden="true" />
                <h2 ref={headingRef} tabIndex={-1} className="mt-4 text-h2 outline-none">
                  Got it, {form.name.trim().split(' ')[0]}.
                </h2>
                <p className="mt-3 max-w-[48ch] text-body-lg text-ink-700">
                  {form.whatsapp ? 'We will reply on WhatsApp' : 'We will call you back'} within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-labelledby="form-step-title">
                <Progress step={step} />

                <AnimatePresence mode="wait" initial={false}>
                  <motion.fieldset key={step} {...slide} className="mt-10 min-w-0">
                    <legend className="sr-only">
                      Step {step + 1} of 3: {STEPS[step]}
                    </legend>
                    <h2 id="form-step-title" ref={headingRef} tabIndex={-1} className="text-h2 outline-none">
                      {TITLES[step]}
                    </h2>

                    {step === 0 && (
                      <div className="mt-7">
                        <p id="services-hint" className="text-body text-ink-700">
                          Pick one or more.
                        </p>
                        <div
                          role="group"
                          aria-label="Services"
                          aria-describedby={errors.services ? 'services-hint services-err' : 'services-hint'}
                          className="mt-4 flex flex-wrap gap-2.5"
                        >
                          {serviceOptions.map((title) => (
                            <Chip key={title} on={form.services.includes(title)} onClick={() => toggleService(title)}>
                              {title}
                            </Chip>
                          ))}
                        </div>
                        <ErrorText id="services-err" msg={errors.services} />
                      </div>
                    )}

                    {step === 1 && (
                      <div className="mt-7 grid gap-6 sm:grid-cols-2">
                        <Field
                          label="Shoot or event date"
                          hint="Leave empty if it isn't fixed yet."
                          name="date"
                          type="date"
                          min={today()}
                          value={form.date}
                          onChange={(v) => set('date', v)}
                          error={errors.date}
                        />
                        <Field
                          label="City or venue"
                          hint="Where the shoot or event happens."
                          name="place"
                          autoComplete="address-level2"
                          placeholder="e.g. Noida, Pragati Maidan"
                          value={form.place}
                          onChange={(v) => set('place', v)}
                        />
                        <Field
                          label="Duration or guests"
                          name="scale"
                          placeholder="e.g. 2 days, 300 guests"
                          value={form.scale}
                          onChange={(v) => set('scale', v)}
                          className="sm:col-span-2"
                        />
                        <div className="sm:col-span-2">
                          <p id="budget-label" className="text-[15px] font-semibold text-ink-950">
                            Budget <span className="font-normal text-ink-700">(optional)</span>
                          </p>
                          <div role="group" aria-labelledby="budget-label" className="mt-3 flex flex-wrap gap-2.5">
                            {BUDGETS.map((b) => (
                              <Chip key={b} on={form.budget === b} onClick={() => set('budget', form.budget === b ? '' : b)}>
                                {b}
                              </Chip>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="mt-7 grid gap-6 sm:grid-cols-2">
                        <Field
                          label="Your name"
                          name="name"
                          autoComplete="name"
                          required
                          value={form.name}
                          onChange={(v) => set('name', v)}
                          error={errors.name}
                        />
                        <Field
                          label="Mobile number"
                          name="phone"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          prefix="+91"
                          required
                          placeholder="98765 43210"
                          value={form.phone}
                          onChange={(v) => set('phone', v.replace(/[^\d\s]/g, '').slice(0, 12))}
                          error={errors.phone}
                        />
                        <div className="sm:col-span-2">
                          <Toggle
                            on={form.whatsapp}
                            onChange={(v) => set('whatsapp', v)}
                            label="Reply on WhatsApp"
                            hint="We'll message this number instead of calling."
                          />
                        </div>
                        <Field
                          label="Email"
                          optional
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={(v) => set('email', v)}
                          error={errors.email}
                        />
                        <Field
                          label="Reference link"
                          optional
                          name="link"
                          type="url"
                          placeholder="https://"
                          value={form.link}
                          onChange={(v) => set('link', v)}
                          error={errors.link}
                        />
                        <Field
                          label="Anything else"
                          optional
                          name="message"
                          multiline
                          placeholder="Brief, references, timings…"
                          value={form.message}
                          onChange={(v) => set('message', v)}
                          className="sm:col-span-2"
                        />
                      </div>
                    )}
                  </motion.fieldset>
                </AnimatePresence>

                <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-cream-300 pt-6">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setErrors({})
                        go(step - 1)
                      }}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-[3px] px-4 text-[15px] font-semibold text-ink-900 transition hover:text-primary-700"
                    >
                      <ArrowLeft size={18} aria-hidden="true" />
                      Back
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={sending}
                    className="ml-auto inline-flex min-h-[48px] items-center gap-2 rounded-[3px] bg-primary-700 px-7 text-[15px] font-semibold text-bone transition hover:bg-primary-800 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {step < 2 ? (
                      <>
                        Next
                        <ArrowRight size={18} aria-hidden="true" />
                      </>
                    ) : sending ? (
                      'Sending…'
                    ) : (
                      'Send enquiry'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Plain contact details */}
          <aside>
            <h2 className="text-h2">Studio &amp; office</h2>
            <dl className="mt-8 divide-y divide-cream-300 border-y border-cream-300">
              <Info icon={Phone} label="Phone">
                <a href={`tel:+${contact.phoneRaw}`} className="font-data hover:text-primary-700">
                  {contact.phone}
                </a>
              </Info>
              <Info icon={MessageCircle} label="WhatsApp">
                <a
                  href={`https://wa.me/${contact.whatsapp}?text=Hi%20Neelam%20Films`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-cream-300 underline-offset-4 hover:text-primary-700"
                >
                  Chat on WhatsApp
                </a>
              </Info>
              <Info icon={Mail} label="Email">
                <a href={`mailto:${contact.email}`} className="break-all hover:text-primary-700">
                  {contact.email}
                </a>
              </Info>
              <Info icon={MapPin} label="Address">
                <span className="font-data text-small">{contact.address}</span>
              </Info>
              <Info icon={Clock} label="Hours">
                <span className="font-data text-small">{contact.hours}</span>
                <span className="mt-1 block text-small text-ink-700">Replies within 24 hours.</span>
              </Info>
            </dl>

            {contact.mapEmbed && (
              <div className="mt-8">
                <iframe
                  title="Neelam Films on Google Maps"
                  src={contact.mapEmbed}
                  className="block aspect-[4/3] w-full border border-cream-300"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                {contact.mapLink && (
                  <a
                    href={contact.mapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-primary-700 hover:text-primary-800"
                  >
                    <MapPin size={18} aria-hidden="true" />
                    Get directions
                    <ArrowRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>
      </section>

      <Faq faqs={FAQS} title="Before you write" className="border-t border-cream-300" />
    </>
  )
}

function QuickRoute({ icon: Icon, label, value, href, external, mono }) {
  return (
    <li>
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className="group flex min-h-[72px] items-center gap-4 border border-bone/20 px-5 py-4 transition hover:border-gold-400 hover:bg-bone/5"
      >
        <Icon size={22} aria-hidden="true" className="shrink-0 text-gold-400" />
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-bone">{label}</span>
          <span className={`block truncate text-small text-cream-200 ${mono ? 'font-data' : ''}`}>{value}</span>
        </span>
        <ArrowRight
          size={18}
          aria-hidden="true"
          className="ml-auto shrink-0 text-cream-200 transition-transform group-hover:translate-x-1"
        />
      </a>
    </li>
  )
}

function Progress({ step }) {
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Form progress">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === step ? 'step' : undefined}>
          <span className={`block h-1 ${i <= step ? 'bg-primary-700' : 'bg-cream-300'}`} />
          <span
            className={`mt-2.5 block text-small leading-snug ${i === step ? 'font-semibold text-ink-950' : 'text-ink-700'}`}
          >
            {i < step ? (
              <Check size={14} aria-hidden="true" className="-mt-0.5 mr-1 inline text-primary-700" />
            ) : (
              <span className="mr-1 tabular-nums">{i + 1}.</span>
            )}
            {label}
            {i < step && <span className="sr-only"> (done)</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

function Chip({ on, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[15px] font-medium transition ${
        on ? 'border-primary-700 bg-primary-700 text-bone' : 'border-cream-300 bg-cream-50 text-ink-900 hover:border-primary-700'
      }`}
    >
      {on && <Check size={16} aria-hidden="true" />}
      {children}
    </button>
  )
}

function Toggle({ on, onChange, label, hint }) {
  return (
    <div className="flex items-start gap-4">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        aria-describedby="wa-hint"
        onClick={() => onChange(!on)}
        className="relative mt-0.5 flex h-11 w-14 shrink-0 items-center justify-center"
      >
        <span className={`relative block h-7 w-12 rounded-full transition-colors ${on ? 'bg-[#1c8a4a]' : 'bg-ink-600'}`}>
          <span
            className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
              on ? 'translate-x-5' : ''
            }`}
          />
        </span>
      </button>
      <span className="pt-2">
        <span className="block text-[15px] font-semibold text-ink-950">{label}</span>
        <span id="wa-hint" className="block text-small text-ink-700">
          {hint}
        </span>
      </span>
    </div>
  )
}

function Field({ label, name, value, onChange, error, hint, optional, required, multiline, prefix, className = '', ...rest }) {
  const id = `f-${name}`
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const base = `w-full min-w-0 border bg-cream-50 px-4 text-body text-ink-950 outline-none transition placeholder:text-ink-600 focus:border-primary-700 focus:ring-2 focus:ring-primary-700/20 ${
    error ? 'border-primary-700' : 'border-cream-300'
  }`
  const props = {
    id,
    name,
    value,
    onChange: (e) => onChange(e.target.value),
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    'aria-required': required || undefined,
    ...rest,
  }
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[15px] font-semibold text-ink-950">
        {label} {optional && <span className="font-normal text-ink-700">(optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-small text-ink-700">
          {hint}
        </p>
      )}
      <div className="mt-2 flex">
        {prefix && (
          <span className="inline-flex items-center border border-r-0 border-cream-300 bg-cream-200 px-3 font-data text-ink-900">
            {prefix}
          </span>
        )}
        {multiline ? <textarea rows={4} className={`${base} py-3`} {...props} /> : <input className={`${base} min-h-[48px]`} {...props} />}
      </div>
      <ErrorText id={`${id}-err`} msg={error} />
    </div>
  )
}

function ErrorText({ id, msg }) {
  if (!msg) return null
  return (
    <p id={id} role="alert" className="mt-2 text-small font-medium text-primary-700">
      {msg}
    </p>
  )
}

function Info({ icon: Icon, label, children }) {
  // dl > div > dt + dd only (valid definition list); the icon sits inside dt
  return (
    <div className="grid grid-cols-[20px_1fr] gap-x-4 py-5">
      <dt className="col-span-2 grid grid-cols-subgrid items-center text-small text-ink-700">
        <Icon size={20} aria-hidden="true" className="text-primary-700" />
        <span>{label}</span>
      </dt>
      <dd className="col-start-2 mt-0.5 min-w-0 text-body text-ink-950">{children}</dd>
    </div>
  )
}

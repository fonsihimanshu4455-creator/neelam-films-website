import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useData } from '../context/DataContext'
import Seo from '../components/common/Seo'
import Faq from '../components/common/Faq'
import ContactLink from '../components/common/ContactLink'
import { mailHref, mapHref, telHref, waHref } from '../lib/contactLinks'
import { faqSchema } from '../lib/faqSchema'
import { consentVersion } from '../lib/consent'
import { SHEET_ENDPOINT } from '../lib/sheet'
import ClickToLoad from '../components/common/ClickToLoad'

const faqsFor = (contact) => [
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
    a: `Yes. Call or WhatsApp us first to fix a time, and use "Get directions" on this page to reach us at ${contact.address}.`,
  },
]

// SHEET_ENDPOINT (lib/sheet) is the Apps Script the landing pages use too → "Leads" sheet.
// The payload keeps the same seven keys; the new answers travel inside `message`,
// so the sheet and the script need no new columns.

const STEPS = ['What you need', 'Details', 'About you']
const TITLES = ['What do you need?', 'Tell us the details', 'Who should we reply to?']
const STORE = 'nf_contact_form'

// Which step-2 questions each service gets, by service id (services.json)
const GROUP_OF = {
  'recording-studio': 'studio',
  podcast: 'podcast',
  'equipment-rental': 'rental',
  'live-events': 'event',
  'live-streaming': 'event',
  production: 'production',
  'web-development': 'web',
  'app-development': 'web',
  'digital-growth': 'growth',
}
const GROUP_TITLE = {
  studio: 'Recording session',
  podcast: 'Podcast session',
  rental: 'Equipment rental',
  event: 'Event',
  production: 'Shoot',
  web: 'Website or app',
  growth: 'Digital growth',
  other: 'Date and place',
}
const SLOTS = ['Morning', 'Afternoon', 'Evening']
const MIC_PEOPLE = ['1', '2', '3', '4+']
// Offers that are booked as their own services, so they are not repeated as Digital Growth help
const OWN_SERVICES = ['Website Development', 'App Development']
const PLATFORMS = ['YouTube', 'Facebook', 'Instagram', 'Zoom', 'Other']
const KINDS = ['Ad film', 'Corporate film', 'Music video', 'Short film']

const INITIAL = {
  services: [],
  studioDate: '',
  studioSlot: '',
  studioAmount: '',
  podDate: '',
  podSlot: '',
  podEpisodes: '',
  podPeople: '',
  podNeeds: [],
  pickup: '',
  returnDate: '',
  equipment: [],
  eventDate: '',
  eventPlace: '',
  eventScale: '',
  platforms: [],
  shootDate: '',
  shootEnd: '',
  shootPlace: '',
  shootKind: [],
  deadline: '',
  growthNeeds: [],
  growthStart: '',
  otherWhat: '',
  budget: '',
  budgetUnsure: true,
  name: '',
  phone: '',
  whatsapp: true,
  email: '',
  message: '',
  link: '',
  marketing: false, // separate opt-in for offers; never needed for a reply
  website: '', // honeypot: hidden from people, bots fill it
}

// Local date (en-CA gives YYYY-MM-DD); toISOString would give yesterday before 5:30 AM in India
const today = () => new Date().toLocaleDateString('en-CA')
const inr = (digits) => (digits ? Number(digits).toLocaleString('en-IN') : '')
// '2027-03-09' -> '9 Mar 2027' (parsed as a local date, so it never shifts a day)
const nice = (d) => {
  if (!d) return ''
  const [y, m, day] = d.split('-').map(Number)
  return new Date(y, m - 1, day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
const toggleIn = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

function loadSaved() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) || 'null')
    if (saved && saved.form) return { form: { ...INITIAL, ...saved.form }, step: Math.min(Math.max(saved.step | 0, 0), 2) }
  } catch {
    // private mode or a broken value: start fresh
  }
  return { form: INITIAL, step: 0 }
}
function save(value) {
  try {
    if (value) sessionStorage.setItem(STORE, JSON.stringify(value))
    else sessionStorage.removeItem(STORE)
  } catch {
    // storage full or blocked: the form still works, it just won't survive a refresh
  }
}

/** Step-2 groups for the chosen services, in a stable order. */
function groupsFor(titles, services) {
  const ids = titles.map((t) => GROUP_OF[services.find((s) => s.title === t)?.id] || 'other')
  return Object.keys(GROUP_TITLE).filter((g) => ids.includes(g))
}

/** Returns { field: message } for the fields of one step. */
function validate(step, f, groups) {
  const e = {}
  if (step === 0 && f.services.length === 0) e.services = 'Pick at least one service.'
  if (step === 1) {
    const shown = {
      studio: ['studioDate'],
      rental: ['pickup', 'returnDate'],
      event: ['eventDate'],
      production: ['shootDate', 'shootEnd'],
      podcast: ['podDate'],
      web: ['deadline'],
      growth: ['growthStart'],
    }
    groups.flatMap((g) => shown[g]).forEach((k) => {
      if (f[k] && f[k] < today()) e[k] = 'This date has passed. Pick today or a later date.'
    })
    if (groups.includes('rental') && f.pickup && f.returnDate && f.returnDate < f.pickup)
      e.returnDate = 'Return date must be on or after the pickup date.'
    if (groups.includes('production') && f.shootDate && f.shootEnd && f.shootEnd < f.shootDate)
      e.shootEnd = 'Last shoot day must be on or after the first.'
  }
  if (step === 2) {
    if (f.name.trim().length < 2) e.name = 'Please write your name.'
    if (f.phone.replace(/\D/g, '').length !== 10) e.phone = 'Enter a 10-digit mobile number, without +91.'
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'This email looks incomplete.'
    if (f.link && !/^https?:\/\/\S+\.\S+/.test(f.link)) e.link = 'Paste the full link, starting with https://'
  }
  return e
}

/** Every answer as { label, value, step }: drives the review list and the sheet message. */
// Rental has fixed per-day rates per item, so budget is only asked for the other services
const askBudget = (groups) => groups.some((g) => g !== 'rental')
function answers(f, groups) {
  const has = (g) => groups.includes(g)
  const list = (a) => a.join(', ')
  const range = (a, b) => (a && b && a !== b ? `${nice(a)} to ${nice(b)}` : nice(a || b))
  return [
    { step: 0, label: 'Services', value: list(f.services) },
    has('studio') && { step: 1, label: 'Studio date', value: nice(f.studioDate) },
    has('studio') && { step: 1, label: 'Time slot', value: f.studioSlot },
    has('studio') && { step: 1, label: 'Hours or songs', value: f.studioAmount },
    has('podcast') && { step: 1, label: 'Podcast date', value: nice(f.podDate) },
    has('podcast') && { step: 1, label: 'Podcast time slot', value: f.podSlot },
    has('podcast') && { step: 1, label: 'Episodes', value: f.podEpisodes },
    has('podcast') && { step: 1, label: 'People on mic', value: f.podPeople },
    has('podcast') && { step: 1, label: 'Podcast needs', value: list(f.podNeeds) },
    has('rental') && { step: 1, label: 'Rental', value: range(f.pickup, f.returnDate) },
    has('rental') && { step: 1, label: 'Equipment', value: list(f.equipment) },
    has('event') && { step: 1, label: 'Event date', value: nice(f.eventDate) },
    has('event') && { step: 1, label: 'Venue or city', value: f.eventPlace },
    has('event') && { step: 1, label: 'Guests or duration', value: f.eventScale },
    has('event') && { step: 1, label: 'Stream on', value: list(f.platforms) },
    has('production') && { step: 1, label: 'Shoot dates', value: range(f.shootDate, f.shootEnd) },
    has('production') && { step: 1, label: 'Location', value: f.shootPlace },
    has('production') && { step: 1, label: 'Making', value: list(f.shootKind) },
    has('web') && { step: 1, label: 'Live by', value: nice(f.deadline) },
    has('growth') && { step: 1, label: 'Help with', value: list(f.growthNeeds) },
    has('growth') && { step: 1, label: 'Start by', value: nice(f.growthStart) },
    has('other') && { step: 1, label: 'Looking for', value: f.otherWhat },
    askBudget(groups) && { step: 1, label: 'Budget', value: f.budget ? `₹${inr(f.budget)}` : "Not sure yet / let's discuss" },
  ].filter((r) => r && r.value)
}

/** One readable line for the sheet's message column (the sheet keeps its seven columns). */
// Sheet "Event Detail": the step-2 answers
function detail(f, groups) {
  return answers(f, groups)
    .filter((r) => r.step === 1)
    .map((r) => `${r.label}: ${r.value}`)
    .join(' | ')
}
// Sheet "Message": what the client wrote, and how to reply
function note(f) {
  // The consent record rides in the message so the Sheet's columns stay the same.
  const consent = `Consent: notice v${consentVersion()} at ${new Date().toISOString()} | Marketing: ${f.marketing ? 'Yes' : 'No'} | Page: ${window.location.href}`
  return [f.message && f.message.trim(), f.link && `Reference: ${f.link}`, `Reply on WhatsApp: ${f.whatsapp ? 'Yes' : 'No'}`, consent]
    .filter(Boolean)
    .join(' | ')
}

export default function Contact() {
  const { data } = useData()
  const { contact, services, equipment = [] } = data
  const FAQS = faqsFor(contact)
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const [searchParams] = useSearchParams()

  // Restore an unfinished form after a refresh, then apply any pre-fill from the URL
  // (a pricing package "Book this" or a service page CTA).
  const [initial] = useState(() => {
    const saved = loadSaved()
    const pre = searchParams.get('service')?.slice(0, 60)
    const msg = searchParams.get('message')
    const form = { ...saved.form }
    const isNew = pre && !form.services.includes(pre)
    if (isNew) form.services = [...form.services, pre]
    if (msg && !form.message) form.message = msg
    return { form, step: isNew ? 0 : saved.step }
  })
  const [form, setForm] = useState(initial.form)
  const [step, setStep] = useState(initial.step)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [gearCat, setGearCat] = useState('')

  useEffect(() => {
    if (!sent) save({ form, step })
  }, [form, step, sent])

  // After a step change, focus the new heading as soon as it mounts (it mounts
  // after the exit animation), so keyboard and screen-reader users land on it.
  const moved = useRef(false)
  const headingRef = (el) => {
    if (el && moved.current) {
      moved.current = false
      el.focus()
    }
  }
  // The confirmation replaces a long form, so bring it on screen and focus it
  const sentRef = (el) => {
    if (!el) return
    el.focus({ preventScroll: true })
    el.parentElement.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
  }
  const go = (n) => {
    moved.current = true
    setErrors({})
    setStep(n)
  }

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e))
  }
  const toggle = (key, v) => set(key, toggleIn(form[key], v))

  const groups = groupsFor(form.services, services)
  const priced = form.services
    .map((t) => services.find((s) => s.title === t))
    .filter((s) => s?.pricing?.length && GROUP_OF[s.id] !== 'rental')
  const offersOf = (id) => (services.find((x) => x.id === id)?.offers || []).map((o) => o.title).filter(Boolean)
  const gearCats = [...new Set(equipment.map((e) => e.category))]
  const cat = gearCat || gearCats[0]

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    // Ignore a second click while the next step is still mounting (a double-click would skip a step)
    if (sending || moved.current) return
    const e = validate(step, form, groups)
    setErrors(e)
    if (Object.keys(e).length) {
      // Move focus to the first field that needs fixing
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"], #services-err')?.focus?.())
      return
    }
    if (step < 2) {
      go(step + 1)
      return
    }

    setSending(true)
    if (form.website) {
      // A bot filled the hidden field: look sent, send nothing.
      save(null)
      setSending(false)
      moved.current = true
      setSent(true)
      return
    }
    const payload = {
      name: form.name.trim(),
      // Plain digits: a leading "+" makes Google Sheets read the cell as a formula (#ERROR!)
      phone: form.phone.replace(/\D/g, ''),
      email: form.email.trim(),
      eventType: form.services.join(', ') || 'General Enquiry',
      eventDetail: detail(form, groups),
      message: note(form),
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

    save(null)
    setSending(false)
    moved.current = true
    setSent(true)
    // Then the thank-you page (this URL is tracked as a lead in Google Ads)
    setTimeout(() => navigate('/thank-you'), 3000)
  }

  const slide = reduce
    ? {}
    : {
        initial: { opacity: 0, x: 16 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -16, transition: { duration: 0.15 } },
        transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] },
      }

  // Service titles from admin data; a pre-filled value that isn't one of them still shows as a chip
  const titles = [...services.map((s) => s.title), 'Other']
  const serviceOptions = [...form.services.filter((s) => !titles.includes(s)), ...titles]
  const field = (name, props) => ({
    name,
    value: form[name],
    onChange: (v) => set(name, v),
    error: errors[name],
    ...props,
  })
  const dateField = (name, label, hint) => field(name, { label, hint, type: 'date', min: today() })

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
            <QuickRoute icon={Phone} label="Call" value={contact.phone} href={telHref(contact)} mono />
            <QuickRoute icon={MessageCircle} label="WhatsApp" value="Chat now" href={waHref(contact)} external />
            <QuickRoute icon={Mail} label="Email" value={contact.email} href={mailHref(contact)} />
          </ul>
        </div>
      </section>

      <section className="px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto grid max-w-7xl items-start gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          {/* Guided form, in its own panel */}
          <div className="min-w-0 rounded-[3px] border border-cream-300 bg-cream-50 p-5 sm:p-8 md:p-10">
            {sent ? (
              <div role="status">
                <CheckCircle2 size={40} className="text-primary-700" aria-hidden="true" />
                <h2 ref={sentRef} tabIndex={-1} className="mt-4 font-title text-[1.75rem] font-semibold leading-tight outline-none">
                  Got it, {form.name.trim().split(' ')[0]}.
                </h2>
                <p className="mt-3 max-w-[48ch] text-body-lg text-ink-700">
                  {form.whatsapp ? 'We will reply on WhatsApp' : 'We will call you back'} within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-labelledby="form-step-title">
                <Progress step={step} />
                {/* Read out by screen readers: sending, and how many fields need fixing */}
                <p role="status" className="sr-only">
                  {sending
                    ? 'Sending your enquiry…'
                    : Object.values(errors).filter(Boolean).length
                      ? `${Object.values(errors).filter(Boolean).length} field(s) need fixing.`
                      : ''}
                </p>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.fieldset key={step} {...slide} className="mt-8 min-w-0">
                    <legend className="sr-only">
                      Step {step + 1} of 3: {STEPS[step]}
                    </legend>
                    <h2
                      id="form-step-title"
                      ref={headingRef}
                      tabIndex={-1}
                      className="font-title text-[1.5rem] font-semibold leading-tight tracking-normal outline-none md:text-[1.75rem]"
                    >
                      {TITLES[step]}
                    </h2>

                    {step === 0 && (
                      <div className="mt-6">
                        <p id="services-hint" className="text-body text-ink-700">
                          Pick one or more. <Req />
                        </p>
                        <div
                          role="group"
                          aria-label="Services"
                          aria-describedby={errors.services ? 'services-hint services-err' : 'services-hint'}
                          className="mt-4 flex flex-wrap gap-2.5"
                        >
                          {serviceOptions.map((title) => (
                            <Chip key={title} on={form.services.includes(title)} onClick={() => toggle('services', title)}>
                              {title}
                            </Chip>
                          ))}
                        </div>
                        <ErrorText id="services-err" msg={errors.services} />
                      </div>
                    )}

                    {step === 1 && (
                      <div className="mt-6 space-y-8">
                        {groups.map((g) => (
                          <Group key={g} title={groups.length > 1 ? GROUP_TITLE[g] : null}>
                            {g === 'studio' && (
                              <>
                                <p className="text-body text-ink-700 sm:col-span-2">
                                  Sessions happen at our studio:{' '}
                                  <ContactLink href={mapHref(contact)}>{contact.address}</ContactLink>
                                </p>
                                <Field {...dateField('studioDate', 'Which day do you want to record?', "Leave empty if you're not sure yet.")} />
                                <Field
                                  {...field('studioAmount', { maxLength: 60,
                                    label: 'How many hours or songs?',
                                    placeholder: 'e.g. 3 hours, 2 songs',
                                  })}
                                />
                                <ChipGroup label="Time slot" className="sm:col-span-2">
                                  {SLOTS.map((v) => (
                                    <Chip key={v} on={form.studioSlot === v} onClick={() => set('studioSlot', form.studioSlot === v ? '' : v)}>
                                      {v}
                                    </Chip>
                                  ))}
                                </ChipGroup>
                              </>
                            )}

                            {g === 'podcast' && (
                              <>
                                {!groups.includes('studio') && (
                                  <p className="text-body text-ink-700 sm:col-span-2">
                                    Podcasts are recorded at our studio:{' '}
                                    <ContactLink href={mapHref(contact)}>{contact.address}</ContactLink>
                                  </p>
                                )}
                                <Field {...dateField('podDate', 'Which day do you want to record the podcast?', "Leave empty if you're not sure yet.")} />
                                <Field
                                  {...field('podEpisodes', { maxLength: 60,
                                    label: 'How many episodes?',
                                    placeholder: 'e.g. 4 episodes, about 1 hour each',
                                  })}
                                />
                                <ChipGroup label="People on mic" className="sm:col-span-2">
                                  {MIC_PEOPLE.map((v) => (
                                    <Chip key={v} on={form.podPeople === v} onClick={() => set('podPeople', form.podPeople === v ? '' : v)}>
                                      {v}
                                    </Chip>
                                  ))}
                                </ChipGroup>
                                <ChipGroup label="What do you need?" className="sm:col-span-2">
                                  {offersOf('podcast').map((v) => (
                                    <Chip key={v} on={form.podNeeds.includes(v)} onClick={() => toggle('podNeeds', v)}>
                                      {v}
                                    </Chip>
                                  ))}
                                </ChipGroup>
                                <ChipGroup label="Time slot" name="podcast-slot" className="sm:col-span-2">
                                  {SLOTS.map((v) => (
                                    <Chip key={v} on={form.podSlot === v} onClick={() => set('podSlot', form.podSlot === v ? '' : v)}>
                                      {v}
                                    </Chip>
                                  ))}
                                </ChipGroup>
                              </>
                            )}

                            {g === 'rental' && (
                              <>
                                <Field {...dateField('pickup', 'Pickup date')} />
                                <Field {...field('returnDate', { label: 'Return date', type: 'date', min: form.pickup || today() })} />
                                {gearCats.length > 0 && (
                                  <div className="sm:col-span-2">
                                    <ChipGroup label="Which equipment?" hint="Pick a category, then the items." scroll>
                                      {gearCats.map((c) => (
                                        <button
                                          key={c}
                                          type="button"
                                          aria-pressed={c === cat}
                                          onClick={() => setGearCat(c)}
                                          className={`min-h-[44px] border-b-2 px-2 text-[15px] font-semibold transition-colors ${
                                            c === cat ? 'border-primary-700 text-primary-700' : 'border-transparent text-ink-700 hover:text-ink-950'
                                          }`}
                                        >
                                          {c}
                                          {form.equipment.some((n) => equipment.find((e) => e.name === n)?.category === c) && (
                                            <span className="ml-1 text-primary-700">
                                              ·<span className="sr-only"> has picks</span>
                                            </span>
                                          )}
                                        </button>
                                      ))}
                                    </ChipGroup>
                                    <div role="group" aria-label={`${cat} items`} className="mt-3 flex flex-wrap gap-2.5">
                                      {equipment
                                        .filter((e) => e.category === cat)
                                        .map((e) => (
                                          <Chip key={e.id} on={form.equipment.includes(e.name)} onClick={() => toggle('equipment', e.name)}>
                                            {e.name}
                                          </Chip>
                                        ))}
                                    </div>
                                    {form.equipment.length > 0 && (
                                      <p className="mt-3 text-small text-ink-700">
                                        Picked ({form.equipment.length}): {form.equipment.join(', ')}
                                      </p>
                                    )}
                                  </div>
                                )}
                                <p className="text-small text-ink-700 sm:col-span-2">
                                  Each item has a fixed per-day rate. We send the total for your dates with the quote.
                                </p>
                              </>
                            )}

                            {g === 'event' && (
                              <>
                                <Field {...dateField('eventDate', 'Event date', "Leave empty if it isn't fixed yet.")} />
                                <Field
                                  {...field('eventPlace', { maxLength: 120,
                                    label: 'Venue or city',
                                    placeholder: 'e.g. Noida, Pragati Maidan',
                                    autoComplete: 'address-level2',
                                  })}
                                />
                                <Field
                                  {...field('eventScale', { maxLength: 80,
                                    label: 'Guests or duration',
                                    placeholder: 'e.g. 300 guests, 2 days',
                                    className: 'sm:col-span-2',
                                  })}
                                />
                                {form.services.some((t) => services.find((s) => s.title === t)?.id === 'live-streaming') && (
                                  <ChipGroup label="Stream on which platforms?" className="sm:col-span-2">
                                    {PLATFORMS.map((v) => (
                                      <Chip key={v} on={form.platforms.includes(v)} onClick={() => toggle('platforms', v)}>
                                        {v}
                                      </Chip>
                                    ))}
                                  </ChipGroup>
                                )}
                              </>
                            )}

                            {g === 'production' && (
                              <>
                                <Field {...dateField('shootDate', 'First shoot day')} />
                                <Field
                                  {...field('shootEnd', {
                                    label: 'Last shoot day',
                                    hint: 'Same as the first for a one-day shoot.',
                                    type: 'date',
                                    min: form.shootDate || today(),
                                  })}
                                />
                                <Field
                                  {...field('shootPlace', { maxLength: 120,
                                    label: 'Location',
                                    placeholder: 'e.g. Gurugram office, outdoor in Delhi',
                                    className: 'sm:col-span-2',
                                  })}
                                />
                                <ChipGroup label="What are we making?" className="sm:col-span-2">
                                  {KINDS.map((v) => (
                                    <Chip key={v} on={form.shootKind.includes(v)} onClick={() => toggle('shootKind', v)}>
                                      {v}
                                    </Chip>
                                  ))}
                                </ChipGroup>
                              </>
                            )}

                            {g === 'web' && (
                              <Field {...dateField('deadline', 'By when should your website or app go live?', "An approximate date is fine. Leave empty if there's no deadline.")} />
                            )}

                            {g === 'growth' && (
                              <>
                                <ChipGroup label="What do you want help with?" className="sm:col-span-2">
                                  {offersOf('digital-growth')
                                    .filter((v) => !OWN_SERVICES.includes(v))
                                    .map((v) => (
                                      <Chip key={v} on={form.growthNeeds.includes(v)} onClick={() => toggle('growthNeeds', v)}>
                                        {v}
                                      </Chip>
                                    ))}
                                </ChipGroup>
                                <Field {...dateField('growthStart', 'When do you want to start?', "Leave empty if you're not sure yet.")} />
                              </>
                            )}

                            {g === 'other' && (
                              <>
                                <Field
                                  {...field('otherWhat', { maxLength: 600,
                                    label: 'What do you have in mind?',
                                    hint: "A line or two is enough. Not sure yet? Leave it empty and we'll work it out on a call.",
                                    multiline: true,
                                    placeholder: 'e.g. a wedding film, a product shoot, a YouTube channel setup',
                                    className: 'sm:col-span-2',
                                  })}
                                />
                              </>
                            )}
                          </Group>
                        ))}

                        {askBudget(groups) && (
                          <Group title={groups.length > 1 ? 'Budget' : null}>
                            <div className="sm:col-span-2">
                              <label htmlFor="f-budget" className="block text-[15px] font-semibold text-ink-950">
                                Approx budget <span className="font-normal text-ink-700">(optional)</span>
                              </label>
                              <div className="mt-2 flex flex-wrap items-center gap-3">
                                <div className="flex w-full max-w-[16rem]">
                                  <span className="inline-flex items-center rounded-l-[3px] border border-r-0 border-ink-600/50 bg-cream-200 px-3 text-ink-900">
                                    ₹
                                  </span>
                                  <input
                                    id="f-budget"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    placeholder="e.g. 1,50,000"
                                    aria-describedby={priced.length ? 'budget-rates' : undefined}
                                    value={inr(form.budget)}
                                    onChange={(e) => {
                                      const digits = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9)
                                      setForm((f) => ({ ...f, budget: digits, budgetUnsure: !digits }))
                                    }}
                                    className={`${INPUT} rounded-l-none tabular-nums`}
                                  />
                                </div>
                                <Chip on={form.budgetUnsure} onClick={() => setForm((f) => ({ ...f, budget: '', budgetUnsure: true }))}>
                                  Not sure yet / Let’s discuss
                                </Chip>
                              </div>
                              {priced.length > 0 && (
                                <ul id="budget-rates" className="mt-3 space-y-1 text-small text-ink-700">
                                  {priced.map((s) => (
                                    <li key={s.id}>
                                      <span className="font-semibold text-ink-900">{s.title}:</span>{' '}
                                      {s.pricing.map((p) => `${p.name} ${p.price} ${p.unit}`).join(' · ')}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </Group>
                        )}
                      </div>
                    )}

                    {step === 2 && (
                      <div className="mt-6">
                        <Review rows={answers(form, groups)} onEdit={go} />
                        <div className="mt-8 grid gap-6 sm:grid-cols-2">
                          <Field {...field('name', { label: 'Your name', maxLength: 80, autoComplete: 'name', required: true })} />
                          <Field
                            {...field('phone', {
                              label: 'Mobile number',
                              type: 'tel',
                              inputMode: 'numeric',
                              autoComplete: 'tel-national',
                              prefix: '+91',
                              required: true,
                              placeholder: '98765 43210',
                              // Pasted "+91 98765 43210" or "098765 43210": keep the last 10 digits
                              onChange: (v) => {
                                const d = v.replace(/\D/g, '').replace(/^0/, '').slice(0, 12)
                                set('phone', d.length > 10 && d.startsWith('91') ? d.slice(2) : d)
                              },
                            })}
                          />
                          <div className="sm:col-span-2">
                            <Toggle
                              on={form.whatsapp}
                              onChange={(v) => set('whatsapp', v)}
                              label="Reply on WhatsApp"
                              hint="We'll message this number instead of calling."
                            />
                          </div>
                          <Field {...field('email', { label: 'Email', maxLength: 120, optional: true, type: 'email', autoComplete: 'email' })} />
                          <Field
                            {...field('link', { label: 'Reference link', maxLength: 300, optional: true, type: 'url', placeholder: 'https://' })}
                          />
                          <Field
                            {...field('message', { maxLength: 1000,
                              label: 'Anything else',
                              optional: true,
                              multiline: true,
                              placeholder: 'Brief, references, timings…',
                              className: 'sm:col-span-2',
                            })}
                          />
                        </div>
                        <div className="absolute -left-[10000px] h-px w-px overflow-hidden" aria-hidden="true">
                          <label>
                            Leave this empty
                            <input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
                          </label>
                        </div>
                        <label className="mt-8 flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed text-ink-900">
                          <input
                            type="checkbox"
                            checked={form.marketing}
                            onChange={(e) => set('marketing', e.target.checked)}
                            className="mt-1 h-5 w-5 shrink-0 accent-primary-700"
                          />
                          <span>
                            Also send me occasional offers on WhatsApp, SMS or email.{' '}
                            <span className="text-ink-700">Optional. You can stop them any time.</span>
                          </span>
                        </label>
                        <p className="mt-5 text-small leading-relaxed text-ink-700">
                          We use your name, phone, email and the answers above only to reply to this enquiry and prepare your quote.
                          We keep enquiries for a limited time and you can ask us to delete yours. Read the{' '}
                          <Link to="/privacy" className="font-semibold text-primary-700 underline underline-offset-4">
                            Privacy Policy
                          </Link>
                          .
                        </p>
                      </div>
                    )}
                  </motion.fieldset>
                </AnimatePresence>

                <div className="mt-10 flex items-center gap-3 border-t border-cream-300 pt-6">
                  <button
                    type="button"
                    disabled={step === 0}
                    onClick={() => go(step - 1)}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[3px] border border-ink-600/50 bg-white px-5 text-[15px] font-semibold text-ink-900 transition-[color,border-color,transform] duration-150 hover:border-ink-900 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
                  >
                    <ArrowLeft size={18} aria-hidden="true" />
                    Back
                  </button>
                  {step < 2 ? (
                    <button
                      type="submit"
                      className="ml-auto inline-flex min-h-[48px] items-center gap-2 rounded-[3px] bg-primary-700 px-7 text-[15px] font-semibold text-bone transition-[background-color,transform] duration-150 hover:bg-primary-800 active:scale-[0.97]"
                    >
                      Next
                      <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  ) : (
                    <button type="submit" disabled={sending} aria-busy={sending} className="nf-send-btn ml-auto">
                      <div className="svg-wrapper-1" aria-hidden="true">
                        <div className="svg-wrapper">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22">
                            <path fill="none" d="M0 0h24v24H0z" />
                            <path fill="currentColor" d="M1.946 9.315c-.522-.174-.527-.455.01-.634l19.087-6.362c.529-.176.832.12.684.638l-5.454 19.086c-.15.529-.455.547-.679.045L12 14l6-8-8 6-8.054-2.685z" />
                          </svg>
                        </div>
                      </div>
                      <span>{sending ? 'Sending…' : 'Send enquiry'}</span>
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Plain contact details */}
          <aside>
            <h2 className="font-title text-[1.5rem] font-semibold leading-tight tracking-normal md:text-[1.75rem]">Studio &amp; office</h2>
            <dl className="mt-8 divide-y divide-cream-300 border-y border-cream-300">
              <Info icon={Phone} label="Phone">
                <ContactLink href={telHref(contact)} className="font-data">
                  {contact.phone}
                </ContactLink>
              </Info>
              <Info icon={MessageCircle} label="WhatsApp">
                <ContactLink href={waHref(contact)}>Chat on WhatsApp</ContactLink>
              </Info>
              <Info icon={Mail} label="Email">
                <ContactLink href={mailHref(contact)} className="break-all">
                  {contact.email}
                </ContactLink>
              </Info>
              <Info icon={MapPin} label="Address">
                <ContactLink href={mapHref(contact)} className="font-data text-small [text-wrap:pretty]">
                  {contact.address}
                </ContactLink>
              </Info>
              <Info icon={Clock} label="Hours">
                <span className="font-data text-small">{contact.hours}</span>
                <span className="mt-1 block text-small text-ink-700">Replies within 24 hours.</span>
              </Info>
            </dl>

            {contact.mapEmbed && (
              <div className="mt-8">
                <ClickToLoad
                  kind="map"
                  title="Neelam Films on Google Maps"
                  src={contact.mapEmbed}
                  autoWithConsent
                  note="The map loads from Google Maps, which may set cookies. Nothing loads until you ask."
                  className="block aspect-[4/3] w-full rounded-[3px] border border-cream-300"
                  iframeProps={{ loading: 'lazy', referrerPolicy: 'no-referrer-when-downgrade' }}
                />
                <a
                  href={mapHref(contact)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-primary-700 underline-offset-4 hover:text-primary-800 hover:underline"
                >
                  <MapPin size={18} aria-hidden="true" />
                  Get directions
                  <ArrowUpRight size={16} aria-hidden="true" />
                  <span className="sr-only"> (opens Google Maps in a new tab)</span>
                </a>
              </div>
            )}
          </aside>
        </div>
      </section>

      <Faq faqs={FAQS} title="Before you write" className="border-t border-cream-300" />
    </>
  )
}

// Fields: white fill, a visible 1px border, 48px tall, 2px burgundy ring on focus
const INPUT =
  'w-full min-w-0 rounded-[3px] border border-ink-600/50 bg-white px-4 text-body text-ink-950 outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-ink-600 focus:border-primary-700 focus:ring-2 focus:ring-primary-700 min-h-[48px]'

const Req = () => (
  <span className="text-small font-normal text-ink-700">
    <span aria-hidden="true" className="text-[#b3261e]">*</span> required
  </span>
)

function QuickRoute({ icon: Icon, label, value, href, external, mono }) {
  return (
    <li>
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className="group flex min-h-[72px] items-center gap-4 rounded-[3px] border border-bone/20 px-5 py-4 transition-colors hover:border-gold-400 hover:bg-bone/5"
      >
        <Icon size={22} aria-hidden="true" className="shrink-0 text-gold-400" />
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-bone">{label}</span>
          <span className={`block truncate text-small text-cream-200 ${mono ? 'font-data' : ''}`}>{value}</span>
        </span>
        {external ? (
          <ArrowUpRight size={18} aria-hidden="true" className="ml-auto shrink-0 text-cream-200" />
        ) : (
          <ArrowRight size={18} aria-hidden="true" className="ml-auto shrink-0 text-cream-200 transition-transform group-hover:translate-x-1" />
        )}
      </a>
    </li>
  )
}

function Progress({ step }) {
  return (
    <div>
      <p className="flex items-baseline justify-between text-small text-ink-700">
        <span className="font-semibold text-ink-950">
          Step {step + 1} of {STEPS.length}
        </span>
        <span>{STEPS[step]}</span>
      </p>
      <div
        role="progressbar"
        aria-label="Form progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        className="mt-3 h-1 overflow-hidden rounded-[3px] bg-cream-300"
      >
        <div
          className="h-full origin-left bg-primary-700 transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }}
        />
      </div>
    </div>
  )
}

function Group({ title, children }) {
  return (
    <div className={title ? 'border-t border-cream-300 pt-6 first:border-t-0 first:pt-0' : ''}>
      {title && <h3 className="mb-4 font-title text-[1.125rem] font-semibold tracking-normal text-ink-950">{title}</h3>}
      <div className="grid gap-6 sm:grid-cols-2">{children}</div>
    </div>
  )
}

function ChipGroup({ label, name, hint, scroll, className = '', children }) {
  const id = `cg-${(name || label).replace(/\W+/g, '-').toLowerCase()}`
  return (
    <div className={className}>
      <p id={id} className="text-[15px] font-semibold text-ink-950">
        {label} {!hint && <span className="font-normal text-ink-700">(optional)</span>}
      </p>
      {hint && <p className="mt-0.5 text-small text-ink-700">{hint}</p>}
      <div
        role="group"
        aria-labelledby={id}
        className={`mt-3 flex gap-2.5 ${scroll ? '-mx-1 overflow-x-auto whitespace-nowrap px-1 [scrollbar-width:thin] sm:flex-wrap' : 'flex-wrap'}`}
      >
        {children}
      </div>
    </div>
  )
}

function Review({ rows, onEdit }) {
  return (
    <div className="rounded-[3px] border border-cream-300 bg-white p-4 sm:p-5">
      <h3 className="font-title text-[1rem] font-semibold tracking-normal text-ink-950">You chose</h3>
      <dl className="mt-2 divide-y divide-cream-300">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 py-2 text-[15px] sm:grid-cols-[8rem_1fr_auto]">
            <dt className="text-ink-700">{r.label}</dt>
            <dd className="col-span-2 row-start-2 min-w-0 break-words text-ink-950 sm:col-span-1 sm:col-start-2 sm:row-start-1">
              {r.value}
            </dd>
            <dd className="col-start-2 row-start-1 sm:col-start-3">
              <button
                type="button"
                onClick={() => onEdit(r.step)}
                className="min-h-[44px] px-1 text-small font-semibold text-primary-700 underline-offset-4 hover:underline"
              >
                Edit<span className="sr-only"> {r.label.toLowerCase()}</span>
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Chip({ on, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-[3px] border px-4 text-[15px] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${
        on ? 'border-primary-700 bg-primary-700 text-bone' : 'border-ink-600/50 bg-white text-ink-900 hover:border-primary-700'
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
            className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`}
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
  const cls = `${INPUT} ${error ? '!border-[#b3261e]' : ''} ${prefix ? 'rounded-l-none' : ''}`
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[15px] font-semibold text-ink-950">
        {label}{' '}
        {required && (
          <span className="font-normal">
            <span aria-hidden="true" className="text-[#b3261e]">*</span>
            <span className="sr-only">(required)</span>
          </span>
        )}
        {optional && <span className="font-normal text-ink-700">(optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-small text-ink-700">
          {hint}
        </p>
      )}
      <div className="mt-2 flex">
        {prefix && (
          <span className="inline-flex items-center rounded-l-[3px] border border-r-0 border-ink-600/50 bg-cream-200 px-3 font-data text-ink-900">
            {prefix}
          </span>
        )}
        {multiline ? <textarea rows={4} className={`${cls} py-3`} {...props} /> : <input className={cls} {...props} />}
      </div>
      <ErrorText id={`${id}-err`} msg={error} />
    </div>
  )
}

function ErrorText({ id, msg }) {
  if (!msg) return null
  return (
    <p id={id} role="alert" tabIndex={-1} className="mt-2 flex items-start gap-1.5 text-small font-medium text-[#b3261e] outline-none">
      <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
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

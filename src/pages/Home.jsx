import Seo from '../components/common/Seo'
import { useData } from '../context/DataContext'
import Hero from '../components/home/Hero'
import ClientsMarquee from '../components/home/ClientsMarquee'
import ServicesGrid from '../components/home/ServicesGrid'
import Stats from '../components/home/Stats'
import Testimonials from '../components/home/Testimonials'
import CTASection from '../components/common/CTASection'
import Faq from '../components/common/Faq'
import { faqSchema } from '../lib/faqSchema'

const faqsFor = (contact) => [
  {
    q: 'What does Neelam Films do?',
    a: 'We are a Delhi production house working since 1995: film and ad production, live event coverage, multi-camera live streaming, podcasts, a recording studio and camera and equipment rental.',
  },
  {
    q: 'Where are you based, and do you travel?',
    a: `Our studio is at ${contact.address}, and most of our work is across Delhi NCR. We travel for projects outside NCR and include travel in the quote.`,
  },
  {
    q: 'Can you stream an event live?',
    a: 'Yes. We run multi-camera live streams to YouTube, Facebook and other platforms, with our own crew and equipment on site.',
  },
  {
    q: 'Do you rent cameras without a crew?',
    a: 'Yes. Cameras, lenses, lights and sound gear can be rented on their own, or with an operator if you need one.',
  },
  {
    q: 'How do I get a quote?',
    a: 'Fill the short contact form, call or WhatsApp us with your date, venue and requirement. We reply within 24 hours with a free, itemised quote.',
  },
]

export default function Home() {
  const { data } = useData()
  const FAQS = faqsFor(data.contact)
  return (
    <>
      <Seo
        title="Neelam Films — Production House & Live Event Company in Delhi Since 1995"
        description="Delhi's trusted production house & live-event specialists for 30+ years. Film production, event coverage, live streaming, recording studio & camera rental. Get a free quote."
        path="/"
        schema={faqSchema(FAQS)}
      />
      <Hero />
      <ClientsMarquee />
      <ServicesGrid />
      <Stats />
      <Testimonials />
      <Faq faqs={FAQS} />
      <CTASection beam />
    </>
  )
}

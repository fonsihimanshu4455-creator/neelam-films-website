import Seo from '../components/common/Seo'
import Hero from '../components/home/Hero'
import ClientsMarquee from '../components/home/ClientsMarquee'
import ServicesGrid from '../components/home/ServicesGrid'
import Stats from '../components/home/Stats'
import Testimonials from '../components/home/Testimonials'
import CTASection from '../components/common/CTASection'

export default function Home() {
  return (
    <>
      <Seo
        title="Neelam Films — Production House & Live Event Company in Delhi Since 1995"
        description="Delhi's trusted production house & live-event specialists for 30+ years. Film production, event coverage, live streaming, recording studio & camera rental. Get a free quote."
        path="/"
      />
      <Hero />
      <ClientsMarquee />
      <ServicesGrid />
      <Stats />
      <Testimonials />
      <CTASection />
    </>
  )
}

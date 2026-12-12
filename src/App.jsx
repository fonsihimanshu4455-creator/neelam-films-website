import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { DataProvider } from './context/DataContext'
import { AuthProvider } from './context/AuthContext'

import ScrollToTop from './components/common/ScrollToTop'
import ErrorBoundary from './components/common/ErrorBoundary'
import Layout from './components/layout/Layout'
const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute'))
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'))

// Public pages
// Home is the main landing page: keep it in the first bundle (no extra round trip)
import Home from './pages/Home'
const About = lazy(() => import('./pages/About'))
const ServicePage = lazy(() => import('./pages/ServicePage'))
const Contact = lazy(() => import('./pages/Contact'))
const Blog = lazy(() => import('./pages/Blog'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const ThankYou = lazy(() => import('./pages/ThankYou'))
const Portfolio = lazy(() => import('./pages/Portfolio'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))
const RefundCancellation = lazy(() => import('./pages/RefundCancellation'))

// Admin pages
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const HeroEditor = lazy(() => import('./pages/admin/HeroEditor'))
const ServicesEditor = lazy(() => import('./pages/admin/ServicesEditor'))
const PortfolioEditor = lazy(() => import('./pages/admin/PortfolioEditor'))
const ClientsEditor = lazy(() => import('./pages/admin/ClientsEditor'))
const TestimonialsEditor = lazy(() => import('./pages/admin/TestimonialsEditor'))
const EquipmentEditor = lazy(() => import('./pages/admin/EquipmentEditor'))
const ContactEditor = lazy(() => import('./pages/admin/ContactEditor'))
const AboutEditor = lazy(() => import('./pages/admin/AboutEditor'))
const SettingsEditor = lazy(() => import('./pages/admin/SettingsEditor'))

export default function App() {
  return (
    <DataProvider>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <ErrorBoundary>
          {/* Pages load as separate chunks; the bone fallback matches the page background */}
          <Suspense fallback={<div className="min-h-screen bg-bone" />}>
          <Routes>
            {/* Public site */}
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services/production" element={<ServicePage serviceId="production" />} />
              <Route path="/services/live-events" element={<ServicePage serviceId="live-events" />} />
              <Route path="/services/live-streaming" element={<ServicePage serviceId="live-streaming" />} />
              <Route path="/services/recording-studio" element={<ServicePage serviceId="recording-studio" />} />
              <Route path="/services/podcast" element={<ServicePage serviceId="podcast" />} />
              <Route path="/services/equipment-rental" element={<ServicePage serviceId="equipment-rental" />} />
              <Route path="/services/digital-growth" element={<ServicePage serviceId="digital-growth" />} />
              <Route path="/services/web-development" element={<ServicePage serviceId="web-development" />} />
              <Route path="/services/app-development" element={<ServicePage serviceId="app-development" />} />
              {/* Portfolio page hidden until real work is added — redirect to home */}
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/thank-you" element={<ThankYou />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/refund-cancellation" element={<RefundCancellation />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Admin login (public) */}
            <Route path="/admin" element={<AdminLogin />} />

            {/* Admin protected area */}
            <Route
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/hero" element={<HeroEditor />} />
              <Route path="/admin/services" element={<ServicesEditor />} />
              <Route path="/admin/portfolio" element={<PortfolioEditor />} />
              <Route path="/admin/clients" element={<ClientsEditor />} />
              <Route path="/admin/testimonials" element={<TestimonialsEditor />} />
              <Route path="/admin/equipment" element={<EquipmentEditor />} />
              <Route path="/admin/about" element={<AboutEditor />} />
              <Route path="/admin/contact" element={<ContactEditor />} />
              <Route path="/admin/settings" element={<SettingsEditor />} />
            </Route>
          </Routes>
          </Suspense>
          </ErrorBoundary>
        </BrowserRouter>
      </AuthProvider>
    </DataProvider>
  )
}

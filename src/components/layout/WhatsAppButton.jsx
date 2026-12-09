import { motion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useData } from '../../context/DataContext'

/**
 * Floating WhatsApp button (bottom-right). Hidden on /contact, where WhatsApp
 * is already one of the three routes at the top and the button would sit on the form.
 */
export default function WhatsAppButton() {
  const { data } = useData()
  const number = data.contact.whatsapp
  const url = `https://wa.me/${number}?text=Hi%20Neelam%20Films`
  const { pathname } = useLocation()
  if (pathname === '/contact') return null

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: 'spring', stiffness: 260, damping: 20 }}
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_6px_16px_rgba(18,10,13,0.28)] transition-transform hover:-translate-y-0.5"
    >
      <MessageCircle size={28} className="relative z-10" fill="white" />
    </motion.a>
  )
}

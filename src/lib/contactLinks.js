// Every phone / email / WhatsApp / map link is built from contact.json here,
// so a change in the admin panel reaches every page.
export const telHref = (c) => `tel:+${c.phoneRaw}`
export const mailHref = (c) => `mailto:${c.email}`
export const waHref = (c, text = 'Hi Neelam Films, I would like a quote.') =>
  `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(text)}`
// The saved pin (mapLink) opens our exact place; the search URL is only a fallback.
export const mapHref = (c) =>
  c.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}`

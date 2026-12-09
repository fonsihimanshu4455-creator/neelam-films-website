# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Businesses, event organisers, artists and creators in Delhi NCR who need a production crew: a brand or PSU commissioning a film, a company or temple trust running a live event that has to be filmed, sound-reinforced or streamed, a podcaster or musician booking studio time, a filmmaker renting a camera for a day. They arrive from Google, Google Ads, Meta ads or a referral, usually on a phone, and decide whether to call, WhatsApp or fill the quote form.

## Product Purpose

The website of Neelam Films, a Delhi production house and live-event company working since 1995. Success is a qualified enquiry: a phone call, a WhatsApp message or a quote form (which lands in a Google Sheet and fires the Meta Pixel / Google Ads conversion on /thank-you).

## Positioning

Behind the camera in Delhi since 1995: one crew that has been shooting, lighting, mixing and streaming in the city for three decades, with its own studios and its own rental kit.

## Operating Context

- Services (routes under /services/...): Production (films, TVCs, corporate films), Live Events, Live Streaming, Recording Studio, Podcast Studio, Equipment Rental, Digital Growth, Website Development, App Development. Grouped for presentation as Production (films, live events, streaming), Studios (recording, podcast, rental) and Digital (growth, web, app); Digital is the least important group.
- Standalone ad landing pages: /live-events and /camera-rental (public/*.html), routed by vercel.json.
- An /admin panel edits hero, services, portfolio, clients, testimonials, equipment, about, contact and settings; content lives in src/data/*.json with browser overrides via DataContext.
- A blog with SEO articles.

## Capabilities and Constraints

- React 19 + Vite + Tailwind 3 + framer-motion. No new npm packages without the owner's approval (GSAP declined).
- Must keep working: admin panel, DataContext, blog, contact form to Google Sheet, WhatsApp button, Meta Pixel and gtag, SEO tags and JSON-LD, /live-events and /camera-rental routes, vercel.json redirects.
- Numbers appear in one place only, read from admin data (hero.json stats): 30+ years, 3000+ projects, 500+ clients, 50+ awards. "Since 1995" is the founding year everywhere.

## Brand Commitments

- Name: Neelam Films (the recording arm is referred to as Neelam Recordings in reviews).
- Logo: public/logo.png.
- Owner-pinned palette: Ink #120A0D, Bone #F3EEE7, Burgundy #7A0E2C (brand + primary button), Gold #D4A24B (small marks on dark only), Grey #5E5458 (body text).
- Type roles (owner brief, Dec 2026): Archivo condensed for H1 and stats, Instrument Serif for H2 and quotes, Archivo for titles and text, IBM Plex Mono for small data such as timecode.
- The one line to remember: behind the camera in Delhi since 1995.

## Evidence on Hand

- Showreel: YouTube video wOnpuGu5pkU (hero.json videoId).
- Client logos: public/logos/ (HP, Indian Oil, Audi, DHL, Colgate, Godrej, Nokia, JK Tyre, NHPC, Bharat Petroleum, Treebo, foodpanda, Sangeet Natak Akademi, YouTube).
- Testimonials in src/data/testimonials.json: owner is verifying them against Google; no star ratings shown.
- Absent, must not be fabricated: real project portfolio (owner adds via admin), Google rating (owner will supply), real photographs (all service images are AI renders or Unsplash stock until the owner sends photos), awards list.

## Product Principles

1. Footage first, words second: show the work before describing it.
2. Every claim is a fact the owner can stand behind; no invented reviews, ratings or projects.
3. One enquiry path always in reach: call, WhatsApp or quote.
4. Production leads; studios support; digital services come last.

## Accessibility & Inclusion

Respect prefers-reduced-motion (no autoplaying video, no animation). No content hidden behind animation. Text contrast at WCAG AA on every background.

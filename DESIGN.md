---
name: Neelam Films
description: Behind the camera in Delhi since 1995. Footage first, words second, then the credits.
colors:
  ink: "#120a0d"
  bone: "#f3eee7"
  bone-light: "#faf7f2"
  burgundy: "#7a0e2c"
  burgundy-deep: "#640f27"
  gold: "#d4a24b"
  grey: "#5e5458"
  ink-text: "#1f1418"
  hairline: "#d9cfc3"
  bone-on-ink-muted: "#e9e2d8"
typography:
  display:
    fontFamily: "Archivo (wdth 72), Archivo Display Fallback, sans-serif"
    fontSize: "clamp(3.5rem, 9vw, 9rem)"
    fontWeight: 780
    lineHeight: 0.92
    letterSpacing: "-0.02em"
  display-sm:
    fontFamily: "Archivo (wdth 72), Archivo Display Fallback, sans-serif"
    fontSize: "clamp(3rem, 7vw, 6.5rem)"
    fontWeight: 780
    lineHeight: 0.93
    letterSpacing: "-0.018em"
  heading:
    fontFamily: "Instrument Serif, Instrument Serif Fallback, serif"
    fontSize: "clamp(2.25rem, 4.5vw, 4rem)"
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: "-0.012em"
  quote:
    fontFamily: "Instrument Serif, Instrument Serif Fallback, serif"
    fontSize: "clamp(1.5rem, 1.3rem + 0.5vw, 1.75rem)"
    fontWeight: 400
    lineHeight: 1.3
  title:
    fontFamily: "Archivo, Archivo Fallback, sans-serif"
    fontSize: "clamp(1.5rem, 1.25rem + 0.6vw, 1.75rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  stat:
    fontFamily: "Archivo (wdth 72), Archivo Display Fallback, sans-serif"
    fontSize: "clamp(3rem, 6vw, 5rem)"
    fontWeight: 700
    lineHeight: 1
  body:
    fontFamily: "Archivo, Archivo Fallback, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-lg:
    fontFamily: "Archivo, Archivo Fallback, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, Archivo Fallback, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
  small:
    fontFamily: "Archivo, Archivo Fallback, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  data:
    fontFamily: "IBM Plex Mono, Plex Mono Fallback, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0px"
  sm: "3px"
spacing:
  section-sm: "80px"
  section-lg: "112px"
  gutter-sm: "20px"
  gutter-lg: "32px"
components:
  button-primary:
    backgroundColor: "{colors.burgundy}"
    textColor: "{colors.bone}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "12px 24px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.burgundy-deep}"
  button-on-dark:
    backgroundColor: "transparent"
    textColor: "{colors.bone}"
    rounded: "{rounded.sm}"
    padding: "12px 24px"
    height: "48px"
  button-on-burgundy:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.burgundy}"
    rounded: "{rounded.sm}"
    padding: "12px 24px"
    height: "48px"
---

# Design System: Neelam Films

## Overview

A credits sequence, not a brochure. The home page opens on the full-screen muted showreel; the words arrive after the footage, set in condensed capitals like an opening credit. Below it the page reads like the end roll: who hired the crew, what the crew does (Production first, Studios second, Digital last), the facts once, clients in their own words, and a Burgundy close with the phone number.

Colour fields own whole sections: Ink for footage and facts, Bone for reading, one Burgundy field to close. Nothing glows, nothing is gradient-filled, nothing is boxed in rounded cards.

## Colors

### Primary
- **Burgundy #7a0e2c**: the brand. Primary buttons, links on hover, group headings, the closing field. Hover deepens to #640f27.

### Secondary
- **Gold #d4a24b**: small marks on Ink only (the "+" after a stat, link underlines on Ink). 2.0:1 on Bone, so never on a light background.

### Neutral
- **Ink #120a0d**: hero, the stats section, inner-page heroes, the Work page.
- **Bone #f3eee7**: page background and reading sections; #faf7f2 for the client strip and testimonials.
- **Grey #5e5458**: body text on Bone (6.3:1). Headings on Bone use Ink; text on Ink uses Bone or #e9e2d8.
- **Hairline #d9cfc3**: 1px rules between list rows.

### Named Rules
- **Gold stays on Ink.** Gold on Bone fails contrast and reads as decoration.
- **One Burgundy field per page.** The close. Everywhere else Burgundy is a button or a word.

## Typography

### Hierarchy
Each role has its own face so the page is never flat. Tailwind exposes the roles as `font-display`, `font-heading`, `font-title`, `font-body`, `font-data` and sizes `text-display`, `text-display-sm`, `text-h2`, `text-h3`, `text-quote`, `text-stat`, `text-body`, `text-body-lg`, `text-small`.
- **Display** (Archivo condensed, wdth 72, 780): every page H1, the hero line. Film-title punch.
- **Heading** (Instrument Serif 400): section H2s, large and editorial; the contrast against the condensed display.
- **Title** (Archivo normal width, 600): H3s, service names, card and project titles. Never serif.
- **Body** (Archivo 400–500, 17–18px, line-height 1.6, under 65ch): text, nav, buttons, forms.
- **Stat** (Archivo condensed, tabular figures): the four numbers.
- **Quote** (Instrument Serif, roman or italic, never gold): testimonial quotes and the founder quote.
- **Data** (IBM Plex Mono 400): phone numbers, timecode, hours, address. Nowhere else.

### Named Rules
- **Gold stays on Ink.** Gold on Bone fails contrast and reads as decoration.
- **One Burgundy field per page.** The close. Everywhere else Burgundy is a button or a word.

## Typography

### Hierarchy
- **Display** (Instrument Serif 400, sentence case, 0.95 leading): the hero line only.
- **Headline** (Instrument Serif 400, sentence case): one per section.
- **Title** (Instrument Serif 400): service names in the credits list, project titles.
- **Body** (Manrope 400, 16–20px, under 60ch).
- **Label** (Manrope 600, 15px, sentence case): nav, buttons, group headings, names under quotes.
- **Data** (IBM Plex Mono): phone numbers. Numbers in the stats use Instrument Serif; Plex is for data you would dial or type.

### Named Rules
- **No eyebrows.** A heading carries itself; no tracked caps label above it.
- **No accent word.** No italic, gold or gradient word inside a headline.

## Layout

Max width 1280px (max-w-7xl), 20px gutters on phones, 32px from md. Sections 80px tall padding on phones, 112px on desktop. Production gets a 7/5 split with the large photo frame; Studios a 6/5 split mirrored with a smaller frame; Digital a single line of links. Photo frames have fixed aspect ratios and crop with object-fit: cover, so any 16:10-or-larger photo can replace an AI render without moving the layout.

## Elevation & Depth

Flat. Depth comes from colour fields and the footage. The only shadows: the open Services dropdown and the floating WhatsApp button (both offset, soft).

## Shapes

Square frames for photos and video. Buttons and the dropdown at 3–4px. The WhatsApp button stays round (it is WhatsApp's own mark).

## Components

### Buttons
Primary: Burgundy, Bone text, 48px tall, 15px semibold, sentence case, no arrow glyph. On Ink: transparent with a Bone outline. On Burgundy: Bone fill, Burgundy text. Pressed state moves 1px down.

### Navigation
Bone bar, 84px, logo left, 15px semibold links, a 2px Burgundy underline draws in on hover and marks the current page. "Get a quote" button right.

### Client strip
One row, logos grayscale at 80% opacity, full colour on hover; the loop slows to a fifth of its speed while the pointer is over it (Web Animations playbackRate). Stops under reduced motion.

### Credits list (services)
Rows separated by hairlines: condensed uppercase title, Burgundy arrow, one line of Grey text. Hover turns the title Burgundy and nudges the arrow.

## Do's and Don'ts

### Do:
- Show footage or a real photograph before a claim.
- Read every number from admin (Hero → stats); show them once, statically.
- Keep content visible by default; the only entrance animation is the hero headline after the footage.

### Don't:
- Don't use gold or gradient text, glows, pulse rings or blurred colour blobs.
- Don't use rounded icon-plus-text cards as page structure.
- Don't add star ratings, invented reviews, invented projects or a rating figure the owner has not confirmed.

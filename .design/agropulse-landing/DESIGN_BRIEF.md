# Design Brief: AgroPulse landing page

## Problem

A farm manager juggles a dairy / poultry / cattle operation across spreadsheets,
vendor portals, an ERP, weather apps, and a WhatsApp group with the vet. Critical
signals — a mortality spike, a feeder offline, a yield miss — surface late, get
lost in noise, or only show up in someone's gut feel. They need one screen that
earns their attention at 5am and survives scrutiny in the boardroom at 5pm.

## Solution

A single dark-themed marketing page that demonstrates AgroPulse as an *operations
console for the farm*. The page itself behaves like a small slice of the product —
live-feeling numbers, monospace chrome, the same green-on-black design language —
so the credibility is in the medium, not just the copy.

## Experience principles

1. **Numbers over adjectives.** Every claim is quantified. Adjective-driven marketing
   copy is the anti-pattern in this category.
2. **The page is a sample of the product.** Same dark theme, same monospace chrome,
   same data density.
3. **5am floor, 5pm boardroom.** Glanceable on a phone; serious on a 27" display.

## Aesthetic Direction

- **Philosophy:** *Operator console / dataframe* — terminal-flavored B2B SaaS, dense
  numeric chrome, real dashboard imagery.
- **Tone:** Confident, technical, unsentimental. Closer to a Bloomberg terminal voice
  than a brand poem.
- **Reference points:**
  - [modal.com](https://modal.com) — palette + console feel
  - [linear.app](https://linear.app) — hero pattern + monospace proof + real-UI screenshots
  - [halterhq.com](https://halterhq.com) — agri-specific testimonial structure + truck/laptop juxtaposition
- **Anti-references:**
  - [bigdutchman.com](https://bigdutchman.com) — pure brochureware
  - [taranis.com](https://taranis.com) — orange-on-white, stock farmer hero
  - [climate.com/fieldview](https://climate.com/fieldview) — feature-stew hero

## Existing Patterns

Greenfield repo. Established from scratch:

- **Typography:** Inter (display + body, 400/500/600/700); JetBrains Mono (KPI labels,
  IDs, mono chrome). Both via Google Fonts.
- **Colors:** see palette table below.
- **Spacing:** 4px base scale (4, 8, 12, 16, 24, 32, 48, 64, 96).

### Palette tokens

| Role | Hex | Use |
|---|---|---|
| `--bg` | `#0A0F0D` | Page base |
| `--surface` | `#121815` | Cards / dashboard frames |
| `--border` | `#1F2A24` | Gridlines, dividers |
| `--green` | `#22C55E` | Primary brand / CTAs |
| `--green-bright` | `#4ADE80` | Hover, glow |
| `--amber` | `#F59E0B` | Alert flags |
| `--text` | `#E6EDEA` | Body text |
| `--muted` | `#A8B5AF` | Secondary text |

## Component Inventory

| Component | Status | Notes |
|---|---|---|
| Sticky nav | New | Shrinks on scroll. |
| Hero block | New | Promo MP4 looped + dimmed; logo PNG; H1 tagline; CTAs. |
| Platform section | New | Dashboard JPEG in a framed device mockup with green glow. |
| Pillar cards (×3) | New | Livestock Management · AI Analytics · IoT Data. |
| Metrics strip | New | 4 KPI tiles, monospace numerals. |
| Testimonial row | New | Quantified-outcome quote + farmer + farm + location. |
| Logo strip | New | "Trusted by farms across…" + 5 placeholders. |
| Demo-request form | New | mailto: in v1, real backend later. |
| Footer | New | Wordmark + meta. |

## Key Interactions

- **Nav shrink on scroll** — below `scrollY 80`, height shrinks and bg blurs more (CSS
  class `.scrolled` toggled in JS).
- **Section reveal on scroll** — `IntersectionObserver` adds `.in` class at ≥20% in
  view, CSS animates `opacity 0→1` + `translateY(16px → 0)` over 600ms.
- **Hero video graceful fallback** — autoplay/muted/loop/playsinline; if autoplay is
  blocked, the dimmed vignette + hero copy still carries the page.
- **Form submit** — opens `mailto:` with prefilled body. Form is replaced by a green-
  bordered success card.

## Responsive Behavior

Mobile-first. Breakpoints:

- `< 760px`: single-column. Pillars stack. Metrics 2×2. Hero text caps at ~28ch.
- `>= 760px`: pillars 3-column. Metrics 4-column. Hero text widens.
- `>= 1280px`: container caps at 1200px, centered.

Hero is 100vh on desktop, 80vh on phones.

## Accessibility Requirements

- WCAG AA contrast across all text-on-bg pairs.
- Visible focus ring (`2px solid var(--green-bright)`, `2px` offset).
- Decorative hero video is `aria-hidden="true"`.
- Real `<label>` elements; no placeholder-only labels.
- All interactive controls ≥ 44×44px touch targets.
- Respects `prefers-reduced-motion` — disables reveal animations and hero video.

## Out of Scope

- Real form backend (Formspree / Netlify Forms / serverless).
- Hebrew (RTL) translation toggle.
- Recreating the dashboard as live HTML/JS — kept as static JPEG.
- Final SEO `<meta>` + Open Graph card image.
- Cookie-consent banner (no third-party trackers in v1).
- Analytics wiring.
- Deploy to a host.

# Design Review: AgroPulse — Mobile Adaptation (index.html + demo.html)

Reviewed against: `CONTENT.md` (screen-by-screen content spec — the effective brief; `.design/agropulse-landing/DESIGN_BRIEF.md` describes the retired v1 and was not used)
Philosophy: light, airy RTL marketing — brand `#063970`, accent `#12b981`, Heebo, rounded cards, generous whitespace
Date: 2026-07-10
Scope: mobile (390px) and tablet (768px). Desktop reviewed earlier in the session and is not the subject of this pass.

## Screenshots Captured

| Screenshot | Breakpoint | Description |
| --- | --- | --- |
| `screenshots/idx-s01-hero.png` | Mobile 390 | Hero — floating alert card cut at screen edge |
| `screenshots/idx-menu-open.png` | Mobile 390 | Open burger menu — unstyled bare list |
| `screenshots/idx-s02-sec.png` | Mobile 390 | Hero bottom + leaked floater recurring |
| `screenshots/idx-s05-platform.png` | Mobile 390 | Sector cards — sparse full-width stack |
| `screenshots/demo-m1-dashboard.png` | Mobile 390 | Demo dashboard — good, except header above it |
| `screenshots/demo-m2-flocks.png` | Mobile 390 | Flocks table clipped, columns cut |
| `screenshots/review-index-tablet-768.png` | Tablet 768 | Landing at tablet — floater cut here too |
| `screenshots/review-demo-tablet-768.png` | Tablet 768 | Demo at tablet — icon-only nav despite room |

Measurement notes (Playwright, real 390px viewport): painted width 408px on index (18px leak, masked by `overflow-x:clip`); `.floaty.f-alert` at `left:-18px`; nav/footer link tap-height 32px; in-mockup text down to 10.9px.

> Tooling caveat recorded for posterity: headless Chrome `--screenshot --window-size=390,…` lays out at a minimum 500px viewport and crops — every earlier "mobile screenshot" taken that way was invalid. Use `npx playwright screenshot --viewport-size=390,844` or a Playwright script.

## Summary

The desktop design is strong; mobile is a shrunken desktop rather than a designed layout. Nothing is functionally broken — no horizontal scroll, menus open, grids collapse — but four things look visibly unfinished on a phone: a hero card cut by the screen edge, a bare unstyled navigation menu, a clipped data table in the demo, and a demo header that collapses into a vertical jumble. These are exactly the first four things a visitor meets.

## Must Fix

1. **Hero floating alert card cut off-screen** (`index.html`, `.floaty.f-alert`): hangs 18px past the viewport edge at 390 *and* 768 — reads as a rendering bug, and it's the first screen. See `idx-s01-hero.png`, `review-index-tablet-768.png`. _Fix: at ≤960px re-anchor floaters inside the mockup bounds (`inset-inline-start:8px` instead of negative offset), or hide them and let the mockup stand alone._
2. **Open mobile menu is unstyled** (`index.html`, `.menu` + burger JS): items render as a bare borderless list crowding the header; no panel surface, no dividers, no active feedback, burger doesn't become ✕. See `idx-menu-open.png`. _Fix: dropdown panel — white surface, shadow, divider per item, 48px row height, includes the two CTAs, burger morphs to ✕, closes on selection/outside tap._
3. **Demo stage header collapses at 390** (`demo.html`, `.stage-head`): the hint sentence wraps into a tall one-word-per-line column and both buttons become three-line pills. See `demo-m1-dashboard.png` (top). _Fix: ≤700px hide `.hint`, force single compact row — title truncated, two small buttons inline._
4. **Flocks table clipped with no scroll affordance** (`demo.html`, מעקב להקות screen): 7 columns crushed at 390 — first column wraps mid-word, percentage column amputated. See `demo-m2-flocks.png`. _Fix: scroll wrapper (`overflow-x:auto`) + `min-width:640px` on the table + edge-fade hint; RTL note — initial scroll position must show the right-most (first) columns._

## Should Fix

5. **Sector cards waste the mobile viewport** (`index.html`, תחומי פעילות): five sparse full-width cards ≈190px tall each — a long scroll of near-empty white. See `idx-s05-platform.png`. _Fix: at ≤560px switch to compact 2-column grid (or emoji+title inline rows), tighter padding._
6. **Tap targets below 44px**: nav menu items and footer links measure 32px tall. _Fix: mobile-only padding bump on `.menu a` and footer link rows._
7. **Demo KPI delta text in accent green fails contrast** (`demo.html`, `.up` = `#12b981` on white ≈ 2.5:1 at ~12px). _Fix: darker text-green token (e.g. `#0b8a61`) for text-level use; keep the bright accent for fills/marks._
8. **Demo tablet shows icon-only nav despite ample room** (768px). See `review-demo-tablet-768.png`. _Fix: keep labels down to ~600px; below that, icon+small-label (bottom-tab pattern) instead of bare emoji._
9. **Hero trust row wraps to an orphan** ("✔ ליווי אישי" alone on its own line). _Fix: stack as a tidy right-aligned column at ≤560px._

## Could Improve

10. **In-mockup text at 10.9px on mobile** — decorative, but fuzzy; consider scaling the mockup down as an image-like block (`transform:scale`) rather than reflowing its innards.
11. **No `prefers-reduced-motion` handling** for reveal/pulse animations.
12. **Section padding 64px at mobile** could drop to ~48px to shorten the scroll.
13. **Demo donut + legend** could sit side-by-side at ≥560px within the card instead of stacking.

## What Works Well

- The 390px demo dashboard screen itself (`demo-m1-dashboard.png` below the header) is genuinely good: 2-col KPIs, readable bars, clear donut — keep it.
- Grid collapse breakpoints (960/560 on index, 820 on demo) fire correctly; no true horizontal scroll anywhere.
- Type scale via `clamp()` keeps headlines dignified at every width; RTL integrity is flawless throughout.
- Brand consistency between site and demo (tokens copied, not re-invented) reads as one product.

## Improvement Plan (proposed execution order)

**Phase 1 — the four Must-Fixes** (small, surgical CSS/JS edits; ~all in one pass): floaters, menu panel, demo header, table scroll. Redeploy + re-verify at 390/768 with the Playwright audit script.
**Phase 2 — Should-Fixes 5–9**: sector-card grid, tap targets, contrast token, tablet nav labels, trust row.
**Phase 3 — polish 10–13** as time permits.

Verification per phase: `node scratchpad/mobile_audit.js` (leaks/taps/fonts) + eyeball the regenerated screenshots at 390 & 768.

---

## Execution status (2026-07-10, same day)

- **Done — Must Fix 1–4**: floaters re-anchored inside mockup; burger menu is a real panel (dividers, 48px rows, ✕ morph, closes on link/ESC); demo stage header compacts at ≤600 (hint hidden); flocks table in RTL scroll wrapper (`.tbl-scroll`, min-width 640px).
- **Done — Should Fix 5–9**: sector cards 2-col compact at ≤560; footer/menu tap targets ≥44px; `--accent-ink:#0b8a61` for text-level greens; demo nav keeps labels down to 600px; trust row stacks as column.
- **Done — Could Improve 11–12**: `prefers-reduced-motion` on both pages; section padding 48px at mobile.
- **Not done**: 10 (mockup scale-down) and 13 (donut+legend side-by-side) — deliberately skipped as low-value/higher-risk.
- Verified: audit script reports zero paint leaks (painted width 390/390 on both pages); live URL re-screenshotted at real 390px after deploy.

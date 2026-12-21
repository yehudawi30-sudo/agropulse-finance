# AgroPulse

One-page marketing landing for **AgroPulse** — מערכת מידע חכמה לחוות גידול (פטם, רבייה, פרגיות, בקר, כבשים).

Hebrew RTL, light theme, brand `#063970` + accent `#12b981`, Heebo font.
Design + copy source: `CONTENT.md` (final content doc, screen-by-screen).

## Stack

Self-contained HTML pages (inline CSS/JS, no build step, **no external assets at all** —
Heebo is self-hosted from `assets/heebo-*.woff2`; the Google Fonts links were removed
because they cost two extra origins before any text paints).

`server.js` is a zero-dependency static server: it loads the files into memory once,
pre-compresses them with brotli + gzip, and sets cache headers (HTML `s-maxage=86400`,
assets one year `immutable`). It replaced `pm2 serve`, which sent everything
uncompressed with no `Cache-Control` at all.
Dashboard "screenshots" are pure HTML/CSS mockups. Scroll-reveal animations
(sections are opacity-0 until scrolled into view — full-page screenshots need a
force-reveal first).

## Preview locally

```bash
cd ~/agropulse
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Live: **https://agropulse.cloud** (and https://www.agropulse.cloud)

Two App Service apps in RG `AGROPULSE` serve the same files. The custom domain
is bound to `agropulse-cloud` only — `agropulse-site` is on the F1 free plan,
which cannot hold a custom domain. **Deploy to both, or the domain goes stale.**

| app | plan | serves |
|---|---|---|
| `agropulse-cloud` | `agropulse-demo-plan` (B2) | agropulse.cloud, www.agropulse.cloud |
| `agropulse-site`  | F1 free | agropulse-site.azurewebsites.net |

```bash
cd ~/agropulse
bash deploy.sh          # zips the site and pushes it to both apps
```

**Do not use `az webapp up --html`** any more — it resets the startup command back to
`pm2 serve` and the site loses compression and cache headers. The apps are configured
with startup `node server.js`, `SCM_DO_BUILD_DURING_DEPLOYMENT=false` (there are no
dependencies to build) and **client affinity off** — the `ARRAffinity` cookie it used
to set is a `Set-Cookie` on every response, which stops Cloudflare caching the page.

DNS lives at Cloudflare (nameservers `damon`/`irena`.ns.cloudflare.com, moved off
GoDaddy 25/9/2026).

The apex and `www` are still **grey cloud (DNS only)**, which is why a visitor in
Israel pays a full transatlantic TLS handshake (~1s measured) before the first byte.
Grey is only required *while a managed certificate is being issued or validated* — the
demo subdomains (`demo`, `patam`, `bakar`, `hodu`, `dir`) are all bound, issued and
**proxied (orange)**. The apex certificate is issued, so it can be flipped to orange
the same way. See "Cloudflare cutover" below.

## Notes

- Numbers in the "לקוחות והצלחות" section are demo placeholders — replace with real data.
- Footer email/phone are placeholders.

## Cloudflare cutover — DONE 27/9/2026

Apex and www are proxied and a Cache Rule is active; `demos.html` is a
`cf-cache-status: HIT` at 0.07s from the TLV edge. Kept below for the reasoning
and for how to undo it if a certificate renewal ever fails.

### Original notes

Measured 26/9/2026, before the change: `agropulse.cloud/demos.html` spent **1.0s in the
TLS handshake alone** and ~1.6s to first byte, because the apex is grey-cloud and every
visitor reaches West US 2 directly. The demo subdomains do not pay this — they are proxied.

The origin is now ready for the edge: brotli + gzip, `s-maxage=86400` on HTML, a year on
assets, and **no `Set-Cookie`** (client affinity is off — Cloudflare will not cache a
response that sets a cookie, so this was a prerequisite, not a nicety).

**What to do in Cloudflare** (dashboard → agropulse.cloud → DNS):

1. Turn the cloud **orange** on `A @ → 20.115.232.33` and on `CNAME www`.
   Leave the two `TXT asuid` records alone — they are never proxied.
2. SSL/TLS → Overview → mode **Full** (this is already what the demo hosts use).
3. Rules → Cache Rules → new rule, so HTML is actually held at the edge:
   - If: `Hostname equals agropulse.cloud or www.agropulse.cloud`
   - Then: **Eligible for cache**, Edge TTL **Use cache-control header** (the origin
     already says `s-maxage=86400`), Browser TTL *Respect origin*.

Order matters only when a certificate is being issued — the apex certificate already
exists, so the flip is safe now. Renewal (~5 months) happens while proxied and can fail:
if it does, flip that record back to grey, let it renew, flip it on again.

Verify: `curl -sI https://agropulse.cloud/demos.html | grep -i 'cf-ray\|cf-cache-status'`
should show a `cf-ray`, and a second request `cf-cache-status: HIT`.

# Vortex Hormones — vortexhormones.com

Production website for **Vortex Hormones**, a physician-directed hormone
optimization practice in Cumming, Georgia.

    907 Buford Rd #600, Cumming, GA 30041
    470-239-3974

## Stack

[Astro 5](https://astro.build) + TypeScript + Tailwind 4, output as a fully
static site. No runtime framework ships to the browser — the only client-side
JavaScript is a few dozen lines for the menu, the tabs and the scroll reveal.

```bash
npm install
npm run dev      # local dev server on :4321
npm run build    # static build into dist/
npm run preview  # serve the built output
npm run check    # astro check (types + a11y diagnostics)
```

## Layout

```
src/
  data/          <- ALL editable content lives here
    site.ts          practice identity, NAP, navigation, disclaimer
    treatments.ts    care categories, peptides, care steps, symptoms
    providers.ts     clinical team
    faqs.ts          FAQ content per page
  components/    <- presentation only, no hard-coded copy
  layouts/
    Base.astro       <head>, SEO, JSON-LD, header/footer, reveal script
    Prose.astro      legal / long-form pages
  pages/         <- one file per route
src/scripts/
  attribution.ts <- visit source + phone-tap reporting (no cookies)
public/
  .htaccess      <- clean URLs, redirects, security + cache headers (Hostinger)
  api/lead.php   <- consultation form relay -> n8n
  api/call.php   <- phone-tap relay -> n8n
  robots.txt
functions/, wrangler.toml, public/_headers, scripts/deploy.sh
                 <- Cloudflare Pages setup, kept for rollback only
```

**Content changes go in `src/data/`.** Adding a treatment, editing a bio or
rewording an FAQ should never require touching a component.

## Editorial and medical-claim rules

These are not style preferences. They keep the site legally and medically
defensible, and they are enforced by comments in the data files.

- **Never claim a pharmacy is FDA-approved.** The FDA does not approve,
  license or endorse pharmacies — state boards license them.
- **Never call a compounded preparation FDA-approved.** Compounded products
  are not FDA-approved products.
- `fdaStatus` in `treatments.ts` is **per product** and never inherited. Only
  `'fda-approved'` on a commercially manufactured drug that genuinely holds
  approval for the use described.
- **No guaranteed outcomes.** Use "may", "can be considered", "depending on
  clinical evaluation". Always pair claims with "Individual results vary."
- **No symptom-to-diagnosis shortcuts.** Every symptom list must carry the
  `symptomQualifier` from `treatments.ts`.
- **No competitor disparagement.** The comparison block on `/our-pharmacy` is
  labelled "Unverified Online Products & Sellers" specifically, and states in
  writing that it is not about legitimate telehealth practices.
- **Never invent credentials, patient counts, review scores, prices or
  testimonials.** If something is unverified, add a `TODO_` marker in the data
  file. Those never render to the page.
- **Provider photos must be the actual providers.** `photo: null` renders a
  marked monogram placeholder on purpose. Do not substitute stock photography.

## Forms and PHI

The consultation form collects **only** first name, last name, phone, email,
preferred contact method and an optional service of interest. It must never
collect diagnoses, medications, medical history, symptom detail, lab results,
SSNs or insurance details — this is a plain website form, not a HIPAA-grade
intake platform.

`public/api/lead.php` reads only those fields (plus page, referrer and UTM
tags) and discards anything else in the payload. It **never reports success
unless the lead was actually delivered**: n8n answers 200 only after the
notification email is sent, and anything else makes the form tell the patient
to call. If delivery is not configured it returns 503 for the same reason.

### Lead delivery

```
browser -> /api/lead (PHP on Hostinger) -> n8n "Vortex Leads" workflow
                                            -> email to the practice (full request)
                                            -> Google Sheet lead log (NO service of interest)
                                            -> CRM, if configured (NO service of interest)
browser -> /api/call (tel: link taps)     -> n8n -> email + Sheet log
```

The service of interest goes in the email only: a name next to a treatment
can be health information, so it is kept out of the Sheet and CRM.

The n8n webhook URLs and tokens never reach the browser. They live in
`vortex-config.php`, **one level above the web root** on the server (or at the
path in the `VORTEX_CONFIG` environment variable). Create it in hPanel's File
Manager; it is never committed:

```php
<?php
return [
    'form_webhook_url' => 'https://<n8n-host>/webhook/<form-path>',
    'form_token'       => '<same value as formWebhookSecret in n8n>',
    'call_webhook_url' => 'https://<n8n-host>/webhook/<call-path>',
    'call_token'       => '<same value as callWebhookSecret in n8n>',
    // Optional: extra origins allowed to post, e.g. Hostinger's temporary domain while testing.
    'allowed_origins'  => [],
];
```

Generate each token with `openssl rand -hex 24`. Until the file exists, the
form says "please call" and phone taps are simply not reported.

## Google Ads

`/contact`, `/about`, `/our-physicians` and `/thank-you` are Google Ads
landing pages with a simplified header and footer and restricted wording, and
the site carries the Google Ads tag plus form and click-to-call conversions.
See [docs/google-ads.md](docs/google-ads.md) for what changed, the go-live
checklist and rollback.

## Deployment

Hostinger (Business plan), "Web app -> Deploy from Git" on this repository:

| Setting          | Value           |
| ---------------- | --------------- |
| Node version     | 20.x or 22.x    |
| Install command  | `npm ci`        |
| Build command    | `npm run build` |
| Output directory | `dist`          |

`public/.htaccess` is copied into `dist/` and provides what Cloudflare Pages
did automatically: `/men` serves `men.html`, `/men/` and `/men.html` redirect
to `/men`, `www` redirects to the apex, the custom 404 page, and the security
and cache headers.

After the first deploy, check on the temporary domain before touching
DNS: `/men` loads, `/men/` redirects, an unknown URL shows the site's 404, and
the form reaches n8n. If `/men` or PHP do not work under the web-app deploy,
use a "PHP/HTML website" instead and upload `dist/` from a CI build.

### DNS

`vortexhormones.com` uses Cloudflare nameservers (`reese`/`fiona.ns.cloudflare.com`).
Keep them. Point only the `@` and `www` records at Hostinger, and remove the
domain from the old Cloudflare Pages project. Once Hostinger's SSL certificate
is issued, set Cloudflare SSL/TLS to **Full (strict)**.

Do not touch MX, SPF, DKIM or DMARC records, and do not change nameservers.

### Cloudflare Pages (rollback only)

`functions/`, `wrangler.toml`, `public/_headers` and `scripts/deploy.sh` are
the previous Cloudflare Pages setup, kept so the site can move back. Hostinger
ignores them. **Never commit a token.**

## Accessibility

Targets WCAG 2.2 AA. Every colour pair in the design system has been checked
and passes (the tightest is gold-700 on paper at 3.18:1, used only for large
display text and focus rings, where 3.0 is the requirement).

Ground rules if you change anything: keep the visible focus ring, keep form
labels associated, keep one `h1` per page and no skipped heading levels, and
keep honouring `prefers-reduced-motion`.

The scroll-reveal animation hides content **only** via a class added by
JavaScript, and a 2-second failsafe reveals anything the IntersectionObserver
missed. An animation is never worth the risk of a blank page.

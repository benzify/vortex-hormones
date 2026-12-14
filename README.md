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
functions/
  api/lead.js    <- Cloudflare Pages Function handling the contact form
public/
  _headers       <- security + caching headers
  robots.txt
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

`functions/api/lead.js` reads only those fields and discards anything else in
the payload. It **never reports success unless the lead was actually
delivered**; if delivery is not configured it returns 503 and the form tells
the patient to call instead of silently swallowing the enquiry.

### Wiring up lead delivery

The form is inert until these are set in the Cloudflare Pages project
(Settings → Environment variables, as encrypted secrets):

| Variable          | What it is                                    |
| ----------------- | --------------------------------------------- |
| `RESEND_API_KEY`  | API key from https://resend.com               |
| `LEAD_TO_EMAIL`   | where consultation requests should land       |
| `LEAD_FROM_EMAIL` | a verified sender on your Resend domain       |

Until then, phone remains the working conversion path and the form says so.

## Deployment

Cloudflare Pages, static output from `dist/`.

```bash
npm run build
npx wrangler pages deploy dist --project-name vortex-hormones --branch main
```

`wrangler` must be authenticated first (`npx wrangler login`, or a
`CLOUDFLARE_API_TOKEN` in the environment with **Cloudflare Pages: Edit** and
**Account: Read**). **Never commit a token.** `.gitignore` already excludes
`.env*` apart from `.env.example`.

The apex and `www` hostnames are attached to the Pages project as custom
domains. `vortexhormones.com` already uses Cloudflare nameservers
(`reese`/`fiona.ns.cloudflare.com`).

Do not touch MX, SPF, DKIM or DMARC records, and do not change nameservers.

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

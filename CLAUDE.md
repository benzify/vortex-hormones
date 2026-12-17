# Working on this repo

Context for Claude Code (or any agent) picking up the Vortex Hormones site.

## What this is

The marketing site for **Vortex Hormones** (vortexhormones.com), a
physician-directed hormone optimization practice at 907 Buford Rd #600,
Cumming, GA 30041 — phone 470-239-3974.

Astro 5 + TypeScript + Tailwind 4, static output, deployed to Cloudflare Pages.
Read `README.md` first; it covers the stack, layout and deploy path.

## Architecture, in one paragraph

`src/data/*.ts` is content. `src/components/*.astro` is presentation.
`src/pages/*.astro` composes components. Keep that separation: a copy change
should never require editing a component, and a layout change should never
require editing `src/data/`. `layouts/Base.astro` owns `<head>`, SEO metadata
and the JSON-LD graph, so per-page schema is passed in as a `schema` prop
rather than assembled in the page.

## Ground rules

**This is a medical practice. Claims are the highest-risk part of the site.**
The full list is in `README.md` under "Editorial and medical-claim rules" and
is repeated as comments in `src/data/treatments.ts`. The short version:

- The FDA does not approve pharmacies. Never say or imply otherwise.
- Compounded medication is not FDA-approved medication.
- `fdaStatus` is per product, never inherited, never applied in bulk.
- No guaranteed outcomes, ever. "May", "can be considered", "individual
  results vary".
- Symptom lists always carry the qualifier that symptoms have many causes.
- No competitor is named or disparaged.

**Do not invent business facts.** Specifically: no board certifications,
fellowships, years in practice, patient counts, review scores, prices, lab
panel contents, insurance acceptance, or testimonials unless the practice has
confirmed them. If a task seems to need one, add a `TODO_` marker in the
relevant data file and ask — do not fill it in.

**Pharmacy relationship is unconfirmed.** A community pharmacy operates at the
same suite number, but the legal relationship to Vortex has not been
documented. Until it is, the site says only "on-site pharmacy access",
"pharmacy located at our Cumming location" and "integrated access to a
licensed pharmacy". It must never say Vortex owns, operates or controls a
pharmacy. See the comment block at the top of `src/pages/our-pharmacy.astro`.

**Provider photos must depict the actual providers.** `photo: null` in
`providers.ts` renders a deliberate monogram placeholder. Never substitute
stock photography for a named clinician.

**The contact form must never collect PHI.** No diagnoses, medications,
history, symptoms, lab results, SSN or insurance. If a richer intake is
needed, that belongs on a HIPAA-appropriate platform, not here.

**Accessibility is not optional.** Visible focus rings stay. Form labels stay
associated. One `h1` per page, no skipped heading levels. `prefers-reduced-motion`
is honoured. Check any new component with the keyboard only.

**Keep the writing voice.** Direct, specific, quietly confident, willing to say
what a treatment will *not* do. It is the honesty that differentiates this site
from its competitors — that is the whole positioning. Avoid marketing filler
("cutting-edge", "revolutionary", "transform your life"), exclamation points,
and anything that reads as bro-TRT or as a hospital brochure.

## Common tasks

**Add a treatment category** — append to `categories` in
`src/data/treatments.ts` with an `audience` of `men`, `women` or `both`. The
homepage tabs and the men/women pages pick it up automatically. If the `href`
uses an anchor, make sure a section with that `id` exists on the target page.
The contact form's service dropdown does *not* use categories; it uses
`leadFormServices` in `src/data/site.ts` (see below).

**Google Ads landing pages** — `/contact`, `/about` and `/our-physicians` are
ad landing pages and sitelinks. They pass `landing` to `Base`, which gives them
a practice-only header and footer and drops the therapy list from the clinic
schema. Keep these three pages free of treatment and drug language (TRT,
testosterone, peptides, compounded, prescription, pharmacy, dispense,
telehealth, hormone replacement therapy, optimization, anti-aging, prices,
guarantees), including meta tags, alt text, schema and anything shared with
them (`providers.ts`, `landingCareSteps`, the landing nav and footer). Same
content for every visitor: never vary by referrer or user agent.

**Google Ads tracking** — the Google tag sits at the top of `<head>` in
`layouts/Base.astro`, exactly as supplied. Conversion labels live in
`googleAds` in `src/data/site.ts`; setting a label to `null` switches that
conversion off. The form conversion fires only after `/api/lead` returns OK
(`LeadForm.astro`); `/thank-you` fires nothing. Calls are a click conversion
on tel: links (`src/scripts/ads.ts`), with no number swap and no
`preventDefault`, so the dialer always opens. Both are skipped when the
browser sends Global Privacy Control. Never send form values, enable enhanced
conversions, or add remarketing. The privacy policy describes this setup, so
change both together.

**Add a peptide** — append to `peptides` in `src/data/treatments.ts`. Set
`fdaStatus` honestly and leave `verified: false` with a `TODO_` note until the
practice confirms they actually prescribe it.

**Add a page** — copy the shape of an existing page: `Base` for a normal page
(pass `title`, `description`, `path`, and any `schema`), `Prose` for legal or
long-form content. Add it to `primaryNav` or `footerNav` in `src/data/site.ts`.
The sitemap is generated automatically.

**Change the palette or type scale** — everything is tokenised at the top of
`src/styles/global.css`. Re-check contrast if you touch a colour; the gold
ramp is the tight one.

## Verification before shipping

```bash
npm run check    # must be 0 errors, 0 warnings, 0 hints
npm run build    # must succeed
```

Then confirm: no `TODO_` strings reach `dist/`, no reference to any competitor
or to the original design reference remains, and no credentials are staged.

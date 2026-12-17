# Google Ads: landing-page compliance and conversion tracking

How the site was changed for Google Ads (December 2026): what is where,
how to put it live, and how to change or undo it.

## Background

Google Ads disapproved `/about` and `/our-physicians` under its healthcare
policy, "Prescription drug services". `/contact` is the main ad landing
page. The fix comes in two parts, shipped as two PRs:

| PR | Branch | What | Merge when |
|---|---|---|---|
| [#3](https://github.com/benzify/vortex-hormones/pull/3) | `landing-page-compliance` | Content changes on the 3 landing pages + homepage offer badge | Any time |
| [#4](https://github.com/benzify/vortex-hormones/pull/4) | `google-ads-tracking` | Google tag, conversions, `/thank-you`, privacy policy, this doc | **Only after the practice approves the privacy policy wording** |

#4 is stacked on #3, so merge #3 first. Until then, #4's diff also shows #3's
changes.

Hostinger deploys from `main` ("Deploy from Git"), so **merging a PR puts it
live**.

## Part 1: landing-page compliance (PR #3)

Pages in scope: `/contact`, `/about`, `/our-physicians` (and `/thank-you`,
added in #4). Each passes `landing` to `Base`:

```astro
<Base title="…" description="…" path="/about" landing>
```

What `landing` does:

- **Header** (`components/Header.astro`, `variant="landing"`): Home, Our
  Physicians, About, Contact, phone, Book a Consultation. Applies to the
  desktop bar and the mobile menu. No Men/Women dropdowns or treatment links.
- **Footer** (`components/Footer.astro`): no Care column and no Our Pharmacy
  link. Uses `landingTagline` and `landingDisclaimer`.
- **Clinic JSON-LD** (`layouts/Base.astro`): leaves out `availableService`
  (the HRT/TRT/peptide list) and uses `landingTagline` as the description.

Data, all in `src/data/site.ts`:

| Export | Purpose |
|---|---|
| `landingNav` | Header links on landing pages |
| `landingFooterNav` | Footer links on landing pages |
| `landingTagline` | Footer text and schema description |
| `landingDisclaimer` | Footer disclaimer ("Every patient starts with a consultation and lab testing…") |
| `leadFormServices` | Contact form "Which service" options |
| `heroOffer = null` | Removes the homepage "$99 / Month TRT" badge |

Other content changes:

- `src/data/treatments.ts`: `landingCareSteps` (Consult, Test, Review,
  **Plan**, Monitor). This is used by `<CareProcess steps={…} title="Five steps…">`
  on `/about` and `/our-physicians`. Every other page keeps the six-step
  `careSteps`.
- `src/data/providers.ts`: the Dr. Rice bio and facts now say "emergency
  medicine, urgent care and hormone health". This is shared data, so the
  homepage card matches.
- `src/pages/about.astro`, `our-physicians.astro`, `contact.astro`: copy
  edits with no pharmacy, prescription or competitor wording.

**Same content for everyone.** Nothing varies by referrer, user agent or
`gclid`. Never add that: it is cloaking, and Google will suspend the account.

### Words that must never appear on landing pages

These apply to visible text, meta tags, alt text, JSON-LD, nav and button
labels:

> TRT, testosterone, peptide(s), sermorelin, PT-141, bremelanotide, NAD+,
> GHK-Cu, BPC-157, compounded, prescription, pharmacy, dispense, telehealth,
> hormone replacement therapy, optimize/optimization, anti-aging, boost,
> cure, guaranteed, any price.

Anything shared with these pages counts too: `providers.ts`,
`landingCareSteps`, the landing nav and footer, `LocationBlock`, `CTA`.

Check the built HTML after any change:

```bash
npm run build
for f in contact about our-physicians thank-you; do
  echo "$f $(grep -c -iE '\bTRT\b|testosterone|peptide|sermorelin|PT-141|bremelanotide|NAD\+|GHK|BPC-157|compound|prescription|pharmac|dispens|telehealth|hormone replacement|optimi[sz]|anti-aging|boost|\bcure\b|guarantee|\$[0-9]' dist/$f.html)"
done   # every line must end in 0
```

## Part 2: Google tag and conversions (PR #4)

**Google tag.** It is placed first in `<head>` in `layouts/Base.astro`, so
it loads on every page, once. It is installed exactly as Google Ads supplied
it (`gtm.js?id=AW-18628153114`, no `config` line). If Tag Assistant reports it
as "not set up" after launch, replace it with the standard snippet:

```html
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18628153114"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'AW-18628153114');
</script>
```

**Conversion labels** live in `googleAds` in `src/data/site.ts`:

| Conversion | Label | Fires from |
|---|---|---|
| Contact form submit | `oCIuCNqxi84dEJqezLJF` | `components/LeadForm.astro` |
| Calls from website (click-to-call) | `NTBmCN2xi84dEJqezLJF` | `scripts/ads.ts` |

Set a label to `null` to switch that conversion off without touching any
other code.

**Form conversion**

- It fires only after `/api/lead` returns OK. It never fires on page load, on
  the button click itself, or on a failed submit.
- It fires once per submission, because the button stays disabled after
  success.
- It waits for `event_callback` before redirecting to `/thank-you`, with a
  1.5 s fallback.
- `/thank-you` sends nothing. Do **not** add Google's "page load" version of
  the snippet there, or every lead is counted twice.

**Click-to-call**

- One delegated click listener covers every `tel:` link for 470-239-3974,
  including new Call buttons, automatically.
- It sends `value: 1.0, currency: 'USD'`.
- It never calls `preventDefault` and never waits on Google, so the dialer
  always opens, even if gtag is blocked.
- There is no forwarding-number swap.

**Privacy rules**

- Both conversions are skipped when `navigator.globalPrivacyControl === true`.
- No form values go to Google.
- No enhanced conversions or user-provided data.
- No remarketing or audience tags.
- The privacy policy ("Cookies and advertising measurement") describes
  exactly this. **Change the code and the policy together.**

The site's own visit attribution (`scripts/attribution.ts`, which posts to
`/api/call` and `/api/lead`) is separate and unchanged.

## Go-live checklist

### Step 1: compliance (#3)

1. Merge #3. Hostinger deploys `main`.
2. Clear the Hostinger cache in hPanel.
3. On desktop and mobile, open `/contact`, `/about` and `/our-physicians`.
   Check that the header and footer are simplified, and that the homepage
   badge is gone.
4. Run the words check against the live HTML:
   `curl -s https://vortexhormones.com/about | grep -ciE '<same regex>'`
   It should print 0.
5. In Google Ads, request a review of the disapproved ads and sitelinks.

### Step 2: tracking (#4), after the practice approves the privacy policy

1. If `main` moved since #4 was opened, update the branch:
   `git checkout google-ads-tracking && git merge main && git push`
2. Merge #4, then clear the Hostinger cache.
3. Check in [Tag Assistant](https://tagassistant.google.com):
   - the `AW-18628153114` tag loads once on every page;
   - a real test submission on `/contact` fires **one** form conversion,
     and `/thank-you` fires none;
   - clicking any phone link fires **one** call conversion, and the dialer
     opens;
   - if the tag shows as not set up, switch to the standard snippet above.
4. Within about 24 to 48 hours, Google Ads > Goals > Conversions shows both
   actions as "Recording conversions".

## Rollback

- **Undo a merged PR:** on GitHub, click **Revert** on the merged PR, then
  merge the revert PR. Hostinger redeploys and you clear the cache.
- **Stop one conversion without reverting:** set its label to `null` in
  `googleAds` and deploy.
- **Restore the homepage offer:** set `heroOffer` back to an object in
  `site.ts`. It must not appear on any ad landing page.

## Keeping the branches

Both branches are pushed to `origin`, and the PRs keep the full history and
discussion. Nothing else is needed to preserve them. If #4 has to wait a long
time:

- keep it current with `git merge main` (not rebase, so the PR history
  stays intact);
- re-run `npm run check`, `npm run build` and the words check before
  merging.

Don't delete either branch until its PR is merged. After merging, GitHub
offers to delete the branch; that is safe, because the commits live on in
`main`.

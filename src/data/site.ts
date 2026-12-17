/**
 * Vortex Hormones — single source of truth for practice identity,
 * contact details and navigation. Everything user-visible that is
 * "the business" lives here, not in components.
 */

export const site = {
  name: 'Vortex Hormones',
  legalName: 'Vortex Hormones',
  url: 'https://vortexhormones.com',
  tagline: 'Physician-directed hormone optimization in Cumming, Georgia.',

  /** Agency credit shown at the bottom of the footer. */
  credit: {
    prefix: 'Website managed by',
    label: 'Benzify',
    href: 'https://benzify.us/',
  },

  phone: {
    display: '470-239-3974',
    href: 'tel:+14702393974',
    e164: '+14702393974',
  },

  address: {
    street: '907 Buford Rd #600',
    streetAlt: '907 Buford Rd Ste 600',
    city: 'Cumming',
    region: 'GA',
    regionName: 'Georgia',
    postal: '30041',
    country: 'US',
    /** Full one-line form used in copy and schema. */
    oneLine: '907 Buford Rd #600, Cumming, GA 30041',
    county: 'Forsyth County',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=907+Buford+Rd+%23600%2C+Cumming%2C+GA+30041',
    mapEmbedUrl:
      'https://www.google.com/maps?q=907+Buford+Rd+%23600,+Cumming,+GA+30041&output=embed',
  },

  /**
   * TODO_VERIFY_BUSINESS_HOURS — hours below are a placeholder and are
   * intentionally NOT emitted into structured data until confirmed.
   */
  hoursVerified: false,

  cta: {
    primary: { label: 'Book a Consultation', href: '/contact' },
    secondary: { label: 'Explore Treatments', href: '/#treatments' },
  },

  /** TODO_ADD_SOCIAL_PROFILES — no profiles confirmed, so sameAs is omitted. */
  social: [] as { label: string; href: string }[],
} as const;

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string; blurb?: string }[];
};

export const primaryNav: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Men',
    href: '/men',
    children: [
      { label: 'Testosterone & TRT', href: '/men#testosterone', blurb: 'Evaluation, labs and clinician-directed therapy.' },
      { label: 'Hormone Optimization', href: '/men#hormone-optimization', blurb: 'Thyroid, metabolic and hormonal balance.' },
      { label: 'Medical Weight Management', href: '/weight-loss', blurb: 'Clinician-supervised weight care.' },
      { label: 'Sexual Health', href: '/sexual-health', blurb: 'Evaluation for changes in function and desire.' },
      { label: 'Peptides & Cellular Optimization', href: '/peptides', blurb: 'Prescription peptide therapies when appropriate.' },
      { label: 'Longevity & Wellness', href: '/men#longevity', blurb: 'Long-term health, tracked with data.' },
    ],
  },
  {
    label: 'Women',
    href: '/women',
    children: [
      { label: 'Hormone Evaluation', href: '/women#hormone-evaluation', blurb: 'Objective testing for hormonal symptoms.' },
      { label: 'Perimenopause & Menopause', href: '/women#menopause', blurb: 'Care through the hormonal transition.' },
      { label: 'Medical Weight Management', href: '/weight-loss', blurb: 'Clinician-supervised weight care.' },
      { label: 'Sexual Wellness', href: '/sexual-health', blurb: 'Evaluation for libido and comfort concerns.' },
      { label: 'Peptides & Cellular Optimization', href: '/peptides', blurb: 'Prescription peptide therapies when appropriate.' },
      { label: 'Longevity & Wellness', href: '/women#longevity', blurb: 'Long-term health, tracked with data.' },
    ],
  },
  { label: 'Peptides', href: '/peptides' },
  { label: 'Weight Loss', href: '/weight-loss' },
  { label: 'Sexual Health', href: '/sexual-health' },
  { label: 'Our Physicians', href: '/our-physicians' },
  { label: 'Our Pharmacy', href: '/our-pharmacy' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const footerNav = {
  care: [
    { label: "Men's Hormone Care", href: '/men' },
    { label: "Women's Hormone Care", href: '/women' },
    { label: 'Peptides & Cellular Optimization', href: '/peptides' },
    { label: 'Medical Weight Management', href: '/weight-loss' },
    { label: 'Sexual Health', href: '/sexual-health' },
  ],
  practice: [
    { label: 'Our Physicians', href: '/our-physicians' },
    { label: 'Our Pharmacy', href: '/our-pharmacy' },
    { label: 'About Vortex', href: '/about' },
    { label: 'How Treatment Works', href: '/#how-it-works' },
    { label: 'Contact', href: '/contact' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Use', href: '/terms' },
    { label: 'Accessibility', href: '/accessibility' },
    { label: 'Contact', href: '/contact' },
  ],
};

/**
 * Simplified navigation for the Google Ads landing pages (/contact, /about,
 * /our-physicians). These pages are used as ad landing pages and sitelinks,
 * so they link only to practice pages, never to treatment pages. Every
 * visitor sees the same thing; this is not conditional on the referrer.
 */
export const landingNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Our Physicians', href: '/our-physicians' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const landingFooterNav = {
  practice: [
    { label: 'Our Physicians', href: '/our-physicians' },
    { label: 'About Vortex', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  legal: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Use', href: '/terms' },
    { label: 'Accessibility', href: '/accessibility' },
  ],
};

/** Footer description and clinic schema description on the landing pages. */
export const landingTagline =
  'Physician-directed hormone health care, evaluations and laboratory testing for men and women in Cumming, Georgia.';

/** Options for the contact form's "Which service" dropdown. */
export const leadFormServices = [
  "Men's hormone evaluation",
  "Women's hormone evaluation",
  'Lab testing and results review',
  'Follow-up visit',
];

/** The site-wide medical disclaimer. Rendered in the footer on every page. */
export const medicalDisclaimer =
  'Information on this website is provided for general educational purposes and is not a substitute for professional medical advice, diagnosis or treatment. Treatment recommendations are individualized following evaluation by a qualified healthcare professional. Prescription medications require medical evaluation and may not be appropriate for every patient. Individual results vary.';

/** Footer disclaimer on the landing pages. */
export const landingDisclaimer =
  'Information on this website is provided for general educational purposes and is not a substitute for professional medical advice, diagnosis or treatment. Treatment recommendations are individualized following evaluation by a qualified healthcare professional. Every patient starts with a consultation and lab testing. Care plans are decided only after a medical evaluation. Individual results vary.';

/**
 * Google Ads conversion labels (the part of send_to after the account ID).
 * Set a label to null to switch that conversion off. No form values or
 * other personal data are ever sent with either.
 *   form: "Contact form submit", fired only after a successful submit
 *         (components/LeadForm.astro).
 *   call: "Calls from website", a click conversion fired when a tel: link
 *         for the practice number is clicked (scripts/ads.ts). There is no
 *         forwarding-number swap.
 */
export const googleAds: {
  id: string;
  formConversionLabel: string | null;
  callConversionLabel: string | null;
} = {
  id: 'AW-18628153114',
  formConversionLabel: 'oCIuCNqxi84dEJqezLJF',
  callConversionLabel: 'NTBmCN2xi84dEJqezLJF',
};

/**
 * Master switch for the hero background videos.
 *
 * `false` hides every hero video site-wide: no <video> element is rendered,
 * no poster is used as a backdrop, and nothing under /video is fetched. The
 * heroes fall back to the dark gradient treatment they had before the videos
 * were added.
 *
 * The clips, the encoder script and the per-page `video` props all stay in
 * place, so flipping this back to `true` restores them exactly as they were.
 */
export const heroVideosEnabled = false;

/**
 * Promotional offer badge in the homepage hero. Set to `null` to remove it.
 *
 * Removed for Google Ads healthcare policy: the site publishes no prices.
 * If an offer is restored, it is the only place a figure may be set.
 */
export const heroOffer: {
  /** Qualifier above the figure. Keep it — a bare price reads as the price
   *  every patient pays, and TRT pricing depends on what is prescribed. */
  prefix: string;
  amount: string;
  cadence: string;
  label: string;
  href: string;
} | null = null;

/** Trust markers shown directly beneath the homepage hero. */
export const trustMarkers = [
  { label: 'Physician-Directed', detail: 'Care led by licensed clinicians.' },
  { label: 'Personalized Lab Review', detail: 'Your results, read line by line.' },
  { label: 'On-Site Pharmacy Access', detail: 'A licensed pharmacy at our Cumming location.' },
  { label: 'Ongoing Monitoring', detail: 'Follow-up testing guides adjustments.' },
];

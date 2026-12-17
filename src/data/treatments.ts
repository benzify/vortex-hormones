/**
 * Treatment catalogue.
 *
 * MEDICAL-CLAIM RULES FOR ANYONE EDITING THIS FILE
 * ------------------------------------------------
 * 1. `fdaStatus` is per-product and never inherited. Only set
 *    'fda-approved' for a commercially manufactured drug that genuinely
 *    holds FDA approval for the use described. Compounded preparations are
 *    NOT FDA-approved and must be marked 'compounded'.
 * 2. Never write a guaranteed outcome. Use "may", "can be considered",
 *    "depending on clinical evaluation".
 * 3. `verified` is an INTERNAL flag. It is never rendered. It marks whether
 *    the practice has confirmed it actually offers the item.
 */

export type FdaStatus = 'fda-approved' | 'compounded' | 'prescription';

export type Audience = 'men' | 'women' | 'both';

export type Category = {
  slug: string;
  name: string;
  audience: Audience;
  href: string;
  summary: string;
  /** Bullet points describing what the category covers. */
  points: string[];
  featured?: boolean;
};

export type Treatment = {
  slug: string;
  name: string;
  /** Short label above the name on the card. */
  group: string;
  audience: Audience;
  fdaStatus: FdaStatus;
  summary: string;
  /** Longer, page-level description. */
  detail?: string;
  /** INTERNAL ONLY — never rendered. */
  verified: boolean;
  /** INTERNAL ONLY — never rendered. */
  todo?: string;
};

/** Human-readable badge for a product's regulatory status. */
export function fdaBadge(status: FdaStatus): { label: string; variant: 'gold' | 'rx' } {
  switch (status) {
    case 'fda-approved':
      return { label: 'FDA-Approved Rx', variant: 'rx' };
    case 'compounded':
      return { label: 'Compounded', variant: 'gold' };
    default:
      return { label: 'Prescription', variant: 'rx' };
  }
}

/* ------------------------------------------------------------------ */
/* Care categories                                                     */
/* ------------------------------------------------------------------ */

export const categories: Category[] = [
  {
    slug: 'testosterone',
    name: 'Testosterone Evaluation & TRT',
    audience: 'men',
    href: '/men#testosterone',
    featured: true,
    summary:
      'Laboratory testing and physician evaluation to determine whether testosterone levels are contributing to your symptoms — and clinician-directed therapy when it is appropriate.',
    points: [
      'Comprehensive hormone and metabolic laboratory testing',
      'Physician review of results alongside symptoms and history',
      'Individualized therapy when medically indicated',
      'Scheduled follow-up testing and dose review',
    ],
  },
  {
    slug: 'hormone-optimization',
    name: 'Hormone Optimization',
    audience: 'men',
    href: '/men#hormone-optimization',
    featured: true,
    summary:
      'Hormonal health extends well past a single number. Thyroid, metabolic and adrenal markers are evaluated together so treatment addresses the whole picture.',
    points: [
      'Thyroid and metabolic marker evaluation',
      'Assessment of hormones beyond testosterone',
      'Treatment planning based on objective data',
      'Coordination with your existing care where relevant',
    ],
  },
  {
    slug: 'hormone-evaluation',
    name: 'Hormone Evaluation',
    audience: 'women',
    href: '/women#hormone-evaluation',
    featured: true,
    summary:
      'Objective laboratory testing paired with a clinical conversation, so changes in energy, sleep, mood or cycle are evaluated with data rather than guesswork.',
    points: [
      'Estradiol, progesterone, thyroid and metabolic testing',
      'Review of symptoms, history and medications',
      'Clear explanation of what your results mean',
      'A plan built around your goals and medical needs',
    ],
  },
  {
    slug: 'menopause',
    name: 'Perimenopause & Menopause Care',
    audience: 'women',
    href: '/women#menopause',
    featured: true,
    summary:
      'The hormonal transition is a normal stage of life, and it is also a stage where symptoms deserve real medical attention. Hormone therapy may be considered when it is clinically appropriate for you.',
    points: [
      'Evaluation of hot flashes, night sweats and sleep disruption',
      'Discussion of the benefits and risks of hormone therapy',
      'Individualized treatment when medically appropriate',
      'Ongoing monitoring and adjustment over time',
    ],
  },
  {
    slug: 'weight-management',
    name: 'Medical Weight Management',
    audience: 'both',
    href: '/weight-loss',
    featured: true,
    summary:
      'Weight is a medical topic, not a willpower topic. Evaluation looks at metabolic and hormonal contributors before any treatment is recommended.',
    points: [
      'Metabolic and hormonal laboratory evaluation',
      'Discussion of nutrition, activity and medical contributors',
      'Prescription therapy when clinically appropriate',
      'Clinician follow-up rather than a ship-and-forget refill',
    ],
  },
  {
    slug: 'sexual-health',
    name: 'Sexual Health',
    audience: 'both',
    href: '/sexual-health',
    featured: true,
    summary:
      'Changes in desire, function or comfort can have hormonal, vascular, medication-related or psychological contributors. Evaluation comes first.',
    points: [
      'Confidential evaluation with a licensed clinician',
      'Testing to identify contributing factors',
      'Treatment options discussed openly',
      'Referral or coordination when another specialty is indicated',
    ],
  },
  {
    slug: 'peptides',
    name: 'Peptides & Cellular Optimization',
    audience: 'both',
    href: '/peptides',
    featured: true,
    summary:
      'Prescription peptide therapies and related cellular-health options that may be considered as part of an individualized plan following medical evaluation.',
    points: [
      'Physician evaluation before any peptide is prescribed',
      'Clear explanation of what is known and not known',
      'Dispensing through a licensed pharmacy',
      'Follow-up to review response and tolerability',
    ],
  },
  {
    slug: 'longevity',
    name: 'Longevity & Wellness',
    audience: 'both',
    href: '/men#longevity',
    featured: false,
    summary:
      'A long-horizon view of health: cardiometabolic risk, body composition, sleep, and the markers that tend to move first.',
    points: [
      'Broad laboratory panels reviewed by a clinician',
      'Attention to cardiometabolic and inflammatory markers',
      'Practical, evidence-informed recommendations',
      'Repeat testing to track direction over time',
    ],
  },
];

export const menCategories = categories.filter((c) => c.audience === 'men' || c.audience === 'both');
export const womenCategories = categories.filter((c) => c.audience === 'women' || c.audience === 'both');

/* ------------------------------------------------------------------ */
/* Peptides & cellular optimization                                    */
/* ------------------------------------------------------------------ */

/**
 * NOTE: NAD+ is a coenzyme, not a peptide. The category is deliberately
 * titled "Peptides & Cellular Optimization" so nothing here is mislabelled.
 */
export const peptides: Treatment[] = [
  {
    slug: 'sermorelin',
    name: 'Sermorelin',
    group: 'Peptide therapy',
    audience: 'both',
    fdaStatus: 'compounded',
    verified: false,
    todo: 'TODO_CONFIRM_AVAILABLE_PEPTIDES — confirm Vortex prescribes sermorelin and through which pharmacy.',
    summary:
      'A prescription peptide that acts as an analog of growth hormone-releasing hormone.',
    detail:
      'Sermorelin is a prescription peptide that acts as an analog of growth hormone-releasing hormone. When clinically appropriate, it may be considered as part of an individualized treatment plan following medical evaluation. Whether it is suitable for you depends on your history, your laboratory results and your clinician’s assessment.',
  },
  {
    slug: 'ghk-cu',
    name: 'GHK-Cu (Copper Peptide)',
    group: 'Peptide therapy',
    audience: 'both',
    fdaStatus: 'compounded',
    verified: false,
    todo: 'TODO_CONFIRM_AVAILABLE_PEPTIDES — confirm GHK-Cu formulations offered (topical vs. injectable).',
    summary:
      'A naturally occurring copper-binding peptide studied for roles in skin and tissue biology.',
    detail:
      'GHK-Cu is a naturally occurring copper-binding peptide studied for roles in skin and tissue biology. Available formulations and treatment recommendations depend on the patient’s goals and clinical circumstances. Your clinician will discuss what is known, what is not, and whether it fits your plan.',
  },
  {
    slug: 'pt-141',
    name: 'PT-141 (Bremelanotide)',
    group: 'Sexual health',
    audience: 'both',
    fdaStatus: 'prescription',
    verified: false,
    todo: 'TODO_CONFIRM_AVAILABLE_PEPTIDES — approved indications differ by sex and formulation. Confirm exactly which product/formulation Vortex dispenses before describing FDA status.',
    summary:
      'Acts through melanocortin receptors involved in sexual response.',
    detail:
      'PT-141 (bremelanotide) acts through melanocortin receptors involved in sexual response. Approved indications, formulations and appropriate use differ between patients, and off-label use is a separate clinical decision. Treatment suitability, formulation and use should always be determined by a qualified medical professional.',
  },
  {
    slug: 'nad',
    name: 'NAD+ Optimization',
    group: 'Cellular optimization',
    audience: 'both',
    fdaStatus: 'compounded',
    verified: false,
    todo: 'TODO_CONFIRM_AVAILABLE_PEPTIDES — confirm NAD+ route(s) offered (IV, subcutaneous, oral precursor).',
    summary:
      'A coenzyme involved in cellular energy metabolism.',
    detail:
      'NAD+ is a coenzyme involved in cellular energy metabolism. Vortex can evaluate whether available NAD-related therapies are appropriate as part of a broader wellness plan. NAD+ is not a peptide, which is why it sits under cellular optimization rather than being labelled as one.',
  },
];

/* ------------------------------------------------------------------ */
/* The six-step care process                                           */
/* ------------------------------------------------------------------ */

export const careSteps = [
  {
    n: '01',
    title: 'Consult',
    body: 'Tell us what you’re experiencing and what you’d like to improve.',
  },
  {
    n: '02',
    title: 'Test',
    body: 'Laboratory testing gives your clinician objective data to evaluate alongside symptoms and medical history.',
  },
  {
    n: '03',
    title: 'Review',
    body: 'Your clinician reviews your results and discusses appropriate treatment options.',
  },
  {
    n: '04',
    title: 'Treat',
    body: 'If prescription treatment is appropriate, your plan is personalized around your medical needs.',
  },
  {
    n: '05',
    title: 'Dispense',
    body: 'Patients have access to a licensed pharmacy at the same Cumming location.',
  },
  {
    n: '06',
    title: 'Monitor',
    body: 'Follow-up testing and clinician monitoring help guide adjustments over time.',
  },
];

/**
 * Care steps for the Google Ads landing pages (/about, /our-physicians).
 * No prescription or dispensing step: ends at a plan and follow-up.
 */
export const landingCareSteps = [
  careSteps[0],
  careSteps[1],
  careSteps[2],
  {
    n: '04',
    title: 'Plan',
    body: 'Your provider reviews your results with you and builds a personalized plan around your medical needs and goals.',
  },
  { ...careSteps[5], n: '05' },
];

/** Compact workflow used in the pharmacy differentiator section. */
export const pharmacyFlow = [
  'Test',
  'Physician Review',
  'Personalized Plan',
  'Prescription',
  'On-Site Pharmacy Access',
  'Ongoing Monitoring',
];

/* ------------------------------------------------------------------ */
/* Symptoms                                                            */
/* ------------------------------------------------------------------ */

export const symptomsMen = [
  'Low energy through the day',
  'Reduced libido',
  'Difficulty maintaining muscle',
  'Changes in body composition',
  'Poor recovery after training',
  'Changes in sleep quality',
  'Brain fog or trouble concentrating',
  'Changes in mood or motivation',
];

export const symptomsWomen = [
  'Hot flashes',
  'Night sweats',
  'Sleep disruption',
  'Changes in libido',
  'Persistent fatigue',
  'Brain fog or trouble concentrating',
  'Changes in mood',
  'Changes in body composition',
];

/** The qualifier that must accompany every symptom list on the site. */
export const symptomQualifier =
  'Symptoms like these may have many causes. Laboratory testing and medical evaluation can help determine whether hormone levels are contributing.';

/* ------------------------------------------------------------------ */
/* Laboratory testing                                                  */
/* ------------------------------------------------------------------ */

export const labPanels = [
  {
    title: 'Hormone markers',
    body: 'Testosterone, estradiol, and the pituitary and binding markers that put those numbers in context.',
  },
  {
    title: 'Thyroid function',
    body: 'Thyroid testing, because thyroid symptoms and hormone symptoms overlap more than most people expect.',
  },
  {
    title: 'Metabolic health',
    body: 'Glucose and insulin-related markers, lipids, and the values that track cardiometabolic risk.',
  },
  {
    title: 'General health',
    body: 'Complete blood count, kidney and liver function, and nutrient status such as vitamin D.',
  },
];

/**
 * TODO_CONFIRM_LAB_PANELS — the exact panels, marker counts and pricing
 * have not been confirmed by the practice. No prices are published anywhere
 * on this site until they are.
 */
export const labPanelsVerified = false;

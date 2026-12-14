/**
 * Clinical team.
 *
 * ACCURACY RULE: nothing in this file may be added unless it is verifiable.
 * Do not add fellowships, board certifications, specialties, patient counts
 * or years in practice that have not been confirmed by the provider.
 *
 * `photo: null` deliberately renders a marked placeholder rather than a
 * stock portrait. A stock photo must never stand in for a real clinician.
 *
 * GEORGIA DISPENSING COMPLIANCE — read before editing any provider copy.
 * Georgia grants physician assistants prescriptive authority only. The
 * Georgia Composite Medical Board has stated that mid-level providers may
 * not order bulk drugs for office stock or practitioner dispensing, naming
 * testosterone from 503B facilities specifically. So:
 *   - No page may state or imply that Bhavin Patel, PA dispenses medication.
 *   - Dispensing is attributed to the licensed pharmacy, or to Dr. Rice.
 * Verified with the audit in this repo: dispensing language currently appears
 * only alongside "licensed pharmacy", never alongside a PA. Keep it that way.
 *
 * Verified public identifiers (not rendered — recorded for verification only):
 *   Kenneth M. Rice, MD  — NPI 1831148063
 *   Bhavin Patel, PA     — NPI 1548335896
 */

export type Provider = {
  slug: string;
  name: string;
  credential: string;
  title: string;
  /** Path under /public, or null to render the placeholder. */
  photo: string | null;
  photoAlt: string;
  bio: string;
  /** Short facts rendered as a list. Verified items only. */
  facts: string[];
  /** INTERNAL ONLY — never rendered. */
  todo?: string;
};

export const providers: Provider[] = [
  {
    slug: 'kenneth-rice-md',
    name: 'Kenneth Rice',
    credential: 'MD',
    title: 'Emergency Medicine Physician',
    photo: '/team/kenneth-rice-md.jpg',
    photoAlt: 'Portrait of Kenneth Rice, MD, Emergency Medicine Physician at Vortex Hormones.',
    bio: 'Kenneth Rice, MD is a board-certified emergency medicine physician with extensive experience across emergency medicine, urgent care, telehealth, medical weight management and hormone replacement therapy. His clinical background gives him a broad perspective on the relationship between metabolic health, hormones, symptoms and long-term wellness. Dr. Rice completed medical school at Eastern Virginia Medical School and residency training in emergency medicine through programs associated with Michigan State University and Butterworth/Corewell Health. At Vortex Hormones, he brings physician-led evaluation and ongoing medical oversight to individualized hormone and wellness programs.',
    facts: [
      'Board-certified in emergency medicine',
      'Medical school — Eastern Virginia Medical School',
      'Emergency medicine residency — programs associated with Michigan State University and Butterworth/Corewell Health',
      'Experience across emergency medicine, urgent care, telehealth, medical weight management and hormone replacement therapy',
    ],
  },
  {
    slug: 'bhavin-patel-pa',
    name: 'Bhavin Patel',
    credential: 'PA',
    title: 'Physician Assistant',
    photo: null,
    photoAlt: 'Portrait of Bhavin Patel, PA, Physician Assistant at Vortex Hormones.',
    todo: 'TODO_ADD_PROVIDER_PHOTO — supply an authorized portrait of Bhavin Patel, PA. Placeholder renders until then.',
    bio: 'Bhavin Patel, PA is an experienced Physician Assistant with approximately 25 years in clinical practice. His background includes patient-centered medical care in Georgia and training through Drexel University. At Vortex Hormones, Bhavin works with patients through evaluation, treatment planning, follow-up and ongoing monitoring, helping make personalized hormone and wellness care approachable and accessible.',
    facts: [
      'Physician Assistant',
      'Approximately 25 years in clinical practice',
      'Practice history in Georgia',
      'Education through Drexel University',
    ],
  },
];

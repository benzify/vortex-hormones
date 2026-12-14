/**
 * FAQ content. Answers are written to be medically responsible:
 * no guaranteed outcomes, no blanket FDA claims, no competitor disparagement.
 */

export type Faq = { q: string; a: string };

export const homeFaqs: Faq[] = [
  {
    q: 'What makes Vortex different from an online hormone service?',
    a: 'Vortex is a local medical practice in Cumming, Georgia with physician-directed care and pharmacy access at the same location. Treatment begins with a medical evaluation and laboratory data rather than a questionnaire, and clinical oversight continues after the prescription is written. You know who your clinician is, and you know where your medication is dispensed.',
  },
  {
    q: 'Do I need laboratory testing before treatment?',
    a: 'In nearly all cases, yes. Symptoms alone cannot tell a clinician whether hormone levels are contributing to how you feel. Laboratory testing gives your clinician objective data to evaluate alongside your symptoms, medical history and medications before any treatment is considered.',
  },
  {
    q: 'Does low energy or low libido mean I have low testosterone?',
    a: 'Not necessarily. Symptoms like these may have many causes, including thyroid conditions, sleep disorders, medication effects, nutritional factors, stress and mood conditions. Laboratory testing and medical evaluation can help determine whether hormone levels are contributing.',
  },
  {
    q: 'What is a compounded medication?',
    a: 'A compounded medication is prepared by a pharmacy to meet the needs of an individual patient — for example, at a strength or in a form that is not commercially available. Compounded preparations are not FDA-approved products. Your clinician and pharmacist can explain when a compounded preparation is appropriate for your plan and when a commercially manufactured medication is the better choice.',
  },
  {
    q: 'Is there really a pharmacy at your location?',
    a: 'Patients have access to a licensed pharmacy located at our Cumming location, which means the path from evaluation to prescription to dispensing stays in one place. Prescription medications should only be used under appropriate medical supervision.',
  },
  {
    q: 'How long before I notice a change?',
    a: 'That varies by person, by treatment and by what is being addressed, and no responsible clinic can promise a timeline. What Vortex can commit to is follow-up: repeat testing and clinician review are used to evaluate how you are responding and whether your plan needs adjusting. Individual results vary.',
  },
  {
    q: 'Do you treat both men and women?',
    a: 'Yes. Vortex provides hormone evaluation and treatment for men and women, along with medical weight management, sexual health evaluation, peptide therapies and longevity-focused care. The programs differ because the clinical needs differ.',
  },
  {
    q: 'Where are you located?',
    a: 'Vortex Hormones is at 907 Buford Rd #600, Cumming, GA 30041, serving Forsyth County and the surrounding North Georgia communities including Alpharetta, Johns Creek, Suwanee and Dawsonville. You can call us at 470-239-3974.',
  },
];

export const pharmacyFaqs: Faq[] = [
  {
    q: 'Is the pharmacy FDA-approved?',
    a: 'No pharmacy is. The FDA does not approve, license or endorse pharmacies — pharmacies are licensed by state boards of pharmacy. The FDA approves individual drug products. When a medication in your plan is a commercially manufactured, FDA-approved product, we will tell you that specifically. Compounded preparations are not FDA-approved products, and any clinic telling you otherwise is describing something that does not exist.',
  },
  {
    q: 'Why does it matter where my medication comes from?',
    a: 'Sourcing, dispensing, storage, handling and patient counselling all affect the medication you actually receive. A licensed pharmacy operates under state regulation and a licensed pharmacist. Products bought from unverified online sellers may not have a clear source or a verifiable identity, and there is often no clinical relationship behind them.',
  },
  {
    q: 'Are online medical providers unsafe?',
    a: 'No. Many legitimate telehealth practices provide good care with licensed clinicians and licensed pharmacies. The concern is specifically with unverified online sellers of research chemicals and grey-market products, where the source, identity and handling of the product cannot be confirmed and no clinician is monitoring you.',
  },
  {
    q: 'Do I have to fill my prescription at your location?',
    a: 'On-site pharmacy access is offered for convenience and continuity, not as a requirement. Your prescription is yours. Talk with your clinician about what works best for you.',
  },
];

export const peptideFaqs: Faq[] = [
  {
    q: 'Are peptides right for me?',
    a: 'That is a clinical question, not a catalogue question. Peptide therapies are prescription treatments that may be considered following medical evaluation, and whether any of them is appropriate depends on your history, your laboratory results and your clinician’s assessment. Some patients are not candidates.',
  },
  {
    q: 'Are peptide therapies FDA-approved?',
    a: 'It depends entirely on the specific product. Some peptide medications are FDA-approved for specific indications; compounded peptide preparations are not FDA-approved products. Your clinician will tell you the regulatory status of the specific medication being discussed rather than making a blanket claim.',
  },
  {
    q: 'Why is NAD+ listed under peptides?',
    a: 'It is not, strictly speaking. NAD+ is a coenzyme rather than a peptide, which is why this section is titled Peptides & Cellular Optimization. We would rather be precise than tidy.',
  },
  {
    q: 'What results should I expect?',
    a: 'Individual results vary, and Vortex does not promise specific outcomes from any therapy. Your clinician will explain what is known about a treatment, what is not well established, what the alternatives are, and how your response will be evaluated at follow-up.',
  },
];

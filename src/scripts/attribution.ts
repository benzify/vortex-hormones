/**
 * Visit attribution and phone-tap reporting.
 *
 * What this does, and deliberately does not do:
 * - Remembers, for the current browser tab only (sessionStorage), the UTM
 *   tags and referrer the visit arrived with, plus a random session ID.
 *   No cookies, nothing persistent, no visitor ID across visits.
 * - When a tel: link is tapped, sends the page, referral source and that
 *   session ID to /api/call (our own server). No name, contact details or
 *   form data. Nothing is sent to any third-party script.
 * - Does nothing when the browser signals Global Privacy Control.
 *
 * The privacy policy describes this. Change both together.
 */

const KEY = 'vx-attribution';

export interface Attribution {
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  sessionId: string;
}

const optedOut = () =>
  (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

const randomId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const externalReferrer = () => {
  if (!document.referrer) return '';
  try {
    const ref = new URL(document.referrer);
    if (ref.host === location.host) return '';
    // Origin only: a referring page's path or query can carry personal data.
    return ref.origin;
  } catch {
    return '';
  }
};

const empty = (): Attribution => ({
  referrer: '',
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmTerm: '',
  utmContent: '',
  sessionId: '',
});

/** Attribution for this tab's visit, captured on its first page view. */
export function getAttribution(): Attribution {
  if (optedOut()) return empty();
  try {
    const stored = sessionStorage.getItem(KEY);
    if (stored) return { ...empty(), ...(JSON.parse(stored) as Partial<Attribution>) };

    const params = new URLSearchParams(location.search);
    const fresh: Attribution = {
      referrer: externalReferrer(),
      utmSource: params.get('utm_source') ?? '',
      utmMedium: params.get('utm_medium') ?? '',
      utmCampaign: params.get('utm_campaign') ?? '',
      utmTerm: params.get('utm_term') ?? '',
      utmContent: params.get('utm_content') ?? '',
      sessionId: randomId(),
    };
    sessionStorage.setItem(KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    // Storage blocked (private mode, strict settings): report nothing.
    return empty();
  }
}

/** Page URL without query string or fragment. */
export const currentPage = () => location.origin + location.pathname;

/** Captures attribution and reports taps on any tel: link. Call once per page. */
export function initAttribution(): void {
  if (optedOut()) return;
  getAttribution();

  document.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest?.('a[href^="tel:"]');
    if (!link || !('sendBeacon' in navigator)) return;
    const body = JSON.stringify({ ...getAttribution(), pageUrl: currentPage() });
    navigator.sendBeacon('/api/call', new Blob([body], { type: 'text/plain' }));
  });
}

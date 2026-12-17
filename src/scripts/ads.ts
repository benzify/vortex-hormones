/**
 * Google Ads "Calls from website" click conversion.
 *
 * Fires when a visitor clicks or taps any tel: link for the practice number,
 * wherever it is on the page: header, footer, body, every "Call" button,
 * and any added later (one delegated listener, not per-link handlers).
 *
 * The call must always go through, so this never calls preventDefault and
 * never waits on Google: a tel: link doesn't unload the page, so the hit is
 * sent while the dialer opens. If gtag is missing or blocked, or the browser
 * sends Global Privacy Control, it does nothing and the link works normally.
 * Only the conversion target, value and currency are sent: no form data.
 *
 * The privacy policy describes this. Change both together.
 */
import { site, googleAds } from '../data/site';

type Gtag = (...args: unknown[]) => void;

const digits = (s: string) => s.replace(/\D/g, '');
const practiceNumber = digits(site.phone.display);

let initialised = false;

export function initCallConversion(): void {
  if (initialised || !googleAds.callConversionLabel) return;
  initialised = true;
  const sendTo = `${googleAds.id}/${googleAds.callConversionLabel}`;

  document.addEventListener('click', (event) => {
    try {
      const link = (event.target as Element | null)?.closest?.('a[href^="tel:"]');
      if (!link || !digits(link.getAttribute('href') ?? '').endsWith(practiceNumber)) return;

      const gpc =
        (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
      const gtag = (window as Window & { gtag?: Gtag }).gtag;
      if (gpc || typeof gtag !== 'function') return;

      gtag('event', 'conversion', { send_to: sendTo, value: 1.0, currency: 'USD' });
    } catch {
      // Measurement must never get in the way of the call.
    }
  });
}

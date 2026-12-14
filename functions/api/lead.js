/**
 * POST /api/lead — consultation request handler (Cloudflare Pages Function).
 *
 * DESIGN NOTES
 * ------------
 * - This endpoint must NEVER accept or store protected health information.
 *   Only the contact fields in FIELDS are read; anything else in the payload
 *   is discarded rather than forwarded.
 * - It never reports success unless a lead was actually delivered. A form
 *   that silently swallows enquiries is worse for a medical practice than a
 *   form that tells the patient to call.
 *
 * REQUIRED CLOUDFLARE SECRETS (Pages project → Settings → Environment variables)
 *   RESEND_API_KEY   API key from https://resend.com
 *   LEAD_TO_EMAIL    where consultation requests should land
 *   LEAD_FROM_EMAIL  a verified sender on your Resend domain
 *
 * Until those are set, this endpoint returns 503 and the form shows the
 * practice phone number instead of pretending the message went through.
 */

const FIELDS = ['firstName', 'lastName', 'phone', 'email', 'preferredContact', 'service'];
const MAX_LEN = 200;

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

/** Trim, cap length, and strip control characters (keeps spaces and hyphens). */
const clean = (value) => {
  if (typeof value !== 'string') return '';
  let out = '';
  for (const ch of value) {
    const code = ch.codePointAt(0);
    if (code > 31 && code !== 127) out += ch;
  }
  return out.trim().slice(0, MAX_LEN);
};

const escapeHtml = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== 'POST') {
    return json(405, { error: 'Method not allowed.' });
  }

  let payload;
  try {
    const type = request.headers.get('content-type') || '';
    payload = type.includes('application/json')
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return json(400, { error: 'Could not read that request.' });
  }

  // Honeypot: real people never fill this in. Answer 200 so bots don't retry.
  if (clean(payload.company)) return json(200, { ok: true });

  const lead = {};
  for (const key of FIELDS) lead[key] = clean(payload[key]);

  if (!lead.firstName || !lead.lastName || !lead.phone || !lead.email) {
    return json(400, { error: 'Please complete the required fields.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) {
    return json(400, { error: 'Please enter a valid email address.' });
  }
  if (lead.phone.replace(/\D/g, '').length < 10) {
    return json(400, { error: 'Please enter a valid phone number.' });
  }

  const { RESEND_API_KEY, LEAD_TO_EMAIL, LEAD_FROM_EMAIL } = env;
  if (!RESEND_API_KEY || !LEAD_TO_EMAIL || !LEAD_FROM_EMAIL) {
    // Not configured yet — say so honestly rather than dropping the lead.
    return json(503, {
      error: 'Online requests are not available right now. Please call the practice.',
    });
  }

  const rows = [
    ['Name', `${lead.firstName} ${lead.lastName}`],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Preferred contact', lead.preferredContact || 'Not specified'],
    ['Service of interest', lead.service || 'Not specified'],
  ];

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<h2 style="font-family:sans-serif">New consultation request</h2>
<table style="font-family:sans-serif;border-collapse:collapse">
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:6px 14px 6px 0;color:#555">${escapeHtml(k)}</td><td style="padding:6px 0"><strong>${escapeHtml(v)}</strong></td></tr>`
  )
  .join('\n')}
</table>
<p style="font-family:sans-serif;color:#777;font-size:13px">Submitted from vortexhormones.com. This form does not collect protected health information.</p>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: LEAD_FROM_EMAIL,
        to: [LEAD_TO_EMAIL],
        reply_to: lead.email,
        subject: `Consultation request — ${lead.firstName} ${lead.lastName}`,
        text,
        html,
      }),
    });

    if (!res.ok) return json(502, { error: 'Delivery failed. Please call the practice.' });
    return json(200, { ok: true });
  } catch {
    return json(502, { error: 'Delivery failed. Please call the practice.' });
  }
}

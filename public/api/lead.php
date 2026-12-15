<?php
/**
 * POST /api/lead — consultation request relay (Hostinger / PHP).
 *
 * Port of functions/api/lead.js (the Cloudflare version), with the same
 * rules:
 * - This endpoint must NEVER accept or store protected health information.
 *   Only the fields in VX_LEAD_FIELDS are read; anything else is discarded.
 * - It never reports success unless the lead was actually delivered. n8n
 *   answers 200 only after the notification email has been sent; anything
 *   else becomes a 502 and the form tells the patient to call.
 * - Until the server config exists, it returns 503 for the same reason.
 *
 * Response shapes match lead.js, so LeadForm.astro needs no changes.
 */

declare(strict_types=1);

require __DIR__ . '/_common.php';

const VX_LEAD_FIELDS = ['firstName', 'lastName', 'phone', 'email', 'preferredContact', 'service'];
const VX_ATTRIBUTION_FIELDS = ['pageUrl', 'referrer', 'utmSource', 'utmMedium', 'utmCampaign', 'utmTerm', 'sessionId'];

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    vx_json(405, ['error' => 'Method not allowed.']);
}

$config = vx_config();

if (!vx_same_origin($config)) {
    vx_json(403, ['error' => 'Could not read that request.']);
}

$payload = vx_read_body();
if ($payload === null) {
    vx_json(400, ['error' => 'Could not read that request.']);
}

// Honeypot: real people never fill this in. Answer 200 so bots don't retry.
if (vx_clean($payload['company'] ?? '') !== '') {
    vx_json(200, ['ok' => true]);
}

if (vx_rate_limited('lead', 5)) {
    vx_json(429, ['error' => 'Too many requests. Please call the practice.']);
}

$lead = [];
foreach (VX_LEAD_FIELDS as $key) {
    $lead[$key] = vx_clean($payload[$key] ?? '');
}

if ($lead['firstName'] === '' || $lead['lastName'] === '' || $lead['phone'] === '' || $lead['email'] === '') {
    vx_json(400, ['error' => 'Please complete the required fields.']);
}
if (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u', $lead['email'])) {
    vx_json(400, ['error' => 'Please enter a valid email address.']);
}
if (strlen((string) preg_replace('/\D/', '', $lead['phone'])) < 10) {
    vx_json(400, ['error' => 'Please enter a valid phone number.']);
}

$url = (string) ($config['form_webhook_url'] ?? '');
$token = (string) ($config['form_token'] ?? '');
if ($url === '' || $token === '') {
    // Not configured yet: say so honestly rather than dropping the lead.
    vx_json(503, ['error' => 'Online requests are not available right now. Please call the practice.']);
}

$attribution = [];
foreach (VX_ATTRIBUTION_FIELDS as $key) {
    $attribution[$key] = vx_clean($payload[$key] ?? '');
}

$status = vx_forward($url, $token, [
    'lead' => $lead,
    'attribution' => $attribution,
    'userAgent' => vx_clean($_SERVER['HTTP_USER_AGENT'] ?? ''),
    'submittedAt' => gmdate('c'),
], 20);

if ($status >= 200 && $status < 300) {
    vx_json(200, ['ok' => true]);
}
vx_json(502, ['error' => 'Delivery failed. Please call the practice.']);

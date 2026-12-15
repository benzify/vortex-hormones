<?php
/**
 * POST /api/call — phone-link tap relay (Hostinger / PHP).
 *
 * Fired by navigator.sendBeacon from src/scripts/attribution.ts when a
 * visitor taps a tel: link. Records which page and referral source led to a
 * call attempt. It carries no name, contact details or form data, and the
 * visitor's IP is not forwarded.
 *
 * Always answers 204: a beacon has no one to report an error to, and the
 * call itself never depends on this.
 */

declare(strict_types=1);

require __DIR__ . '/_common.php';

const VX_CALL_FIELDS = ['pageUrl', 'referrer', 'utmSource', 'utmMedium', 'utmCampaign', 'utmTerm', 'utmContent', 'sessionId'];
const VX_PRACTICE_PHONE = '470-239-3974';

function vx_done(): void
{
    http_response_code(204);
    header('Cache-Control: no-store');
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    vx_done();
}

$config = vx_config();
$url = (string) ($config['call_webhook_url'] ?? '');
$token = (string) ($config['call_token'] ?? '');

if ($url === '' || $token === '' || !vx_same_origin($config) || vx_rate_limited('call', 30)) {
    vx_done();
}

$payload = vx_read_body();
if ($payload === null) {
    vx_done();
}

$event = ['phone' => VX_PRACTICE_PHONE];
foreach (VX_CALL_FIELDS as $key) {
    $event[$key] = vx_clean($payload[$key] ?? '');
}
if ($event['pageUrl'] === '') {
    vx_done();
}
$event['userAgent'] = vx_clean($_SERVER['HTTP_USER_AGENT'] ?? '');
$event['timestamp'] = gmdate('c');

// Let the visitor's request finish before talking to n8n.
// LiteSpeed (Hostinger) and PHP-FPM each have their own way to do that.
$finish = function_exists('litespeed_finish_request') ? 'litespeed_finish_request'
    : (function_exists('fastcgi_finish_request') ? 'fastcgi_finish_request' : null);
if ($finish !== null) {
    http_response_code(204);
    header('Cache-Control: no-store');
    $finish();
    vx_forward($url, $token, $event, 8);
    exit;
}

vx_forward($url, $token, $event, 8);
vx_done();

<?php
/**
 * Shared helpers for the /api relays. Not web-reachable (.htaccess returns
 * 404 for any _*.php), and it does nothing when included except define
 * functions.
 *
 * DESIGN NOTES
 * - These relays exist so the n8n webhook URLs and tokens never reach the
 *   browser. The browser talks to /api/lead and /api/call on this domain
 *   only; PHP forwards to n8n server-to-server.
 * - Nothing here logs request bodies, and the visitor's IP is never
 *   forwarded. The IP is used only, hashed, for rate limiting.
 * - Secrets live in a config file OUTSIDE the web root. See README,
 *   "Lead delivery", for its location and fields. It is never committed.
 */

declare(strict_types=1);

const VX_MAX_LEN = 200;
const VX_MAX_BODY = 10240; // bytes

/** Default origins. Extra ones (e.g. Hostinger's temporary domain) go in config 'allowed_origins'. */
const VX_ORIGINS = ['https://vortexhormones.com', 'https://www.vortexhormones.com'];

function vx_json(int $status, array $body): void
{
    http_response_code($status);
    header('Content-Type: application/json');
    header('Cache-Control: no-store');
    echo json_encode($body);
    exit;
}

/**
 * Loads the server-side config, or null if it is missing or incomplete.
 * Location: one level above the web root, or the path in VORTEX_CONFIG.
 */
function vx_config(): ?array
{
    $path = getenv('VORTEX_CONFIG') ?: dirname((string) ($_SERVER['DOCUMENT_ROOT'] ?? __DIR__ . '/..')) . '/vortex-config.php';
    if (!is_file($path) || !is_readable($path)) {
        return null;
    }
    $config = include $path;
    return is_array($config) ? $config : null;
}

/** Trim, cap length, and strip control characters. Mirrors functions/api/lead.js. */
function vx_clean($value): string
{
    if (!is_string($value)) {
        return '';
    }
    $out = preg_replace('/[\x00-\x1F\x7F]/u', '', $value);
    if ($out === null) {
        return ''; // invalid UTF-8
    }
    return mb_substr(trim($out), 0, VX_MAX_LEN);
}

/** Reads a JSON or form-encoded body, size-capped. Returns null if unreadable. */
function vx_read_body(): ?array
{
    $raw = file_get_contents('php://input', false, null, 0, VX_MAX_BODY + 1);
    if ($raw === false || strlen($raw) > VX_MAX_BODY) {
        return null;
    }
    $type = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($type, 'application/x-www-form-urlencoded') !== false) {
        parse_str($raw, $data);
        return $data;
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : null;
}

/** True if the request came from one of this site's pages. */
function vx_same_origin(?array $config): bool
{
    $allowed = array_merge(VX_ORIGINS, (array) ($config['allowed_origins'] ?? []));
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '' && !empty($_SERVER['HTTP_REFERER'])) {
        $parts = parse_url((string) $_SERVER['HTTP_REFERER']);
        if (!empty($parts['scheme']) && !empty($parts['host'])) {
            $origin = $parts['scheme'] . '://' . $parts['host'] . (isset($parts['port']) ? ':' . $parts['port'] : '');
        }
    }
    return in_array(rtrim($origin, '/'), $allowed, true);
}

/**
 * Simple fixed-window rate limit per visitor, stored as small files in the
 * system temp dir. A speed bump for bots, not a security boundary.
 * Behind Cloudflare's proxy every visitor shares a few edge IPs, so the
 * visitor IP Cloudflare reports is preferred when present.
 */
function vx_rate_limited(string $bucket, int $limit, int $windowSeconds = 3600): bool
{
    $ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $dir = sys_get_temp_dir() . '/vortex-rl';
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        return false; // fail open: never block a patient because temp storage is unavailable
    }
    $file = $dir . '/' . $bucket . '-' . hash('sha256', $ip . '|' . $bucket);
    $now = time();
    $fh = @fopen($file, 'c+');
    if ($fh === false) {
        return false;
    }
    flock($fh, LOCK_EX);
    $state = json_decode((string) stream_get_contents($fh), true);
    if (!is_array($state) || ($now - (int) ($state['start'] ?? 0)) >= $windowSeconds) {
        $state = ['start' => $now, 'count' => 0];
    }
    $state['count']++;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($state));
    flock($fh, LOCK_UN);
    fclose($fh);
    return $state['count'] > $limit;
}

/** POSTs JSON to an n8n webhook. Returns the HTTP status, or 0 on network failure. */
function vx_forward(string $url, string $token, array $payload, int $timeout): int
{
    if (!function_exists('curl_init')) {
        return 0;
    }
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'X-Webhook-Token: ' . $token],
        CURLOPT_POSTFIELDS => json_encode($payload),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => $timeout,
        CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
    ]);
    $ok = curl_exec($ch);
    $status = $ok === false ? 0 : (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    curl_close($ch);
    return $status;
}

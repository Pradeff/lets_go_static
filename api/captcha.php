<?php
// Hands out a new captcha for the enquiry form: { token, image }. Same-site requests only.
declare(strict_types=1);
require __DIR__.'/../lib/captcha.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    exit('{}');
}
// fetch() from our own pages sends Sec-Fetch-Site: same-origin; refuse other sites embedding or scripting it
if (!in_array($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin', ['same-origin', 'none'], true)) {
    http_response_code(403);
    exit('{}');
}
try {
    echo json_encode(captcha_new());
} catch (Throwable $e) {
    error_log('Captcha: '.$e->getMessage());
    http_response_code(500);
    echo '{}';
}

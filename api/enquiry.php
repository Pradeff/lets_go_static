<?php
// Checks an enquiry from the website and emails it to the office. Nothing is stored. Needs PHP 8.1+ with mbstring.
// Spam defences, in order: same-site only, size cap, hidden bot field, field checks, link/markup filter,
// per-visitor attempt limits, then a one-use captcha (lib/captcha.php). Only then is the email sent.
declare(strict_types=1);
require __DIR__.'/../lib/captcha.php';

const MAIL_TO = 'whenicu8@gmail.com';
const MAIL_FROM = 'info@letsgohimalaya.com'; // must be a mailbox on the hosting domain, or mail lands in spam

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function reply(int $status, array $errors = []): never
{
    http_response_code($status);
    echo json_encode(['ok' => $status === 200, 'errors' => (object) $errors], JSON_UNESCAPED_UNICODE);
    exit;
}

/** @return array{0: array<string,string>, 1: array<string,string>} cleaned values, errors by field */
function validate(array $post): array
{
    $v = [];
    foreach (['trip', 'name', 'email', 'phone', 'start', 'end', 'people', 'message', 'captcha', 'captcha_token'] as $field) {
        $value = $post[$field] ?? '';
        $v[$field] = is_string($value) && mb_check_encoding($value, 'UTF-8') ? trim($value) : '';
        if ($field !== 'message') {
            $v[$field] = preg_replace('/[\x00-\x1F\x7F]+/', ' ', $v[$field]); // one line only: blocks email header injection
        }
    }
    $v['trip'] = mb_substr($v['trip'], 0, 100);
    $errors = [];
    if (mb_strlen($v['name']) < 2 || mb_strlen($v['name']) > 80) {
        $errors['name'] = 'Enter your name.';
    } elseif (preg_match('#[<>@/\\\\]|https?:|www\.|\d{3}#i', $v['name'])) {
        $errors['name'] = 'Enter your name only, without links or numbers.';
    }
    if (!filter_var($v['email'], FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Enter an email address like name@example.com.';
    }
    if (!preg_match('/^\+?[\d\s().-]{7,20}$/', $v['phone']) || strlen(preg_replace('/\D/', '', $v['phone'])) < 7) {
        $errors['phone'] = 'Enter a phone number with at least 7 digits.';
    }
    $yesterday = date('Y-m-d', time() - 86400); // one day of slack for visitors in other time zones
    foreach (['start' => 'start', 'end' => 'departure'] as $field => $label) {
        if ($v[$field] === '') {
            continue;
        }
        $date = DateTime::createFromFormat('!Y-m-d', $v[$field]);
        if (!$date || $date->format('Y-m-d') !== $v[$field]) {
            $errors[$field] = "Enter a valid $label date.";
        } elseif ($v[$field] < $yesterday) {
            $errors[$field] = "Choose a $label date from today onwards.";
        }
    }
    if ($v['start'] !== '' && $v['end'] !== '' && !isset($errors['start']) && !isset($errors['end']) && $v['end'] < $v['start']) {
        $errors['end'] = 'Choose a departure date after the start date.';
    }
    if ($v['people'] !== '' && filter_var($v['people'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]]) === false) {
        $errors['people'] = 'Enter a number of people from 1 to 100.';
    }
    if (mb_strlen($v['message']) > 3000) {
        $errors['message'] = 'Shorten your message to 3,000 characters.';
    } elseif (preg_match('#<\s*/?\s*[a-z][^>]*>|\[/?url|\[/?link#i', $v['message']) || preg_match_all('#https?://|www\.#i', $v['message']) > 2) {
        $errors['message'] = 'Remove the links or HTML from your message. Up to two links are fine.';
    }
    if (!preg_match('/^\d{5}$/', $v['captcha'])) {
        $errors['captcha'] = 'Type the 5 digits shown in the picture.';
    }
    return [$v, $errors];
}

/** Counts this visitor's events of one kind in the last $window seconds, then records one more when $add. */
function attempts(string $kind, int $window, bool $add = false): int
{
    // shortcut: files in the temp folder keyed by a hash of the address. Move to Redis/DB if traffic grows.
    $file = sys_get_temp_dir().'/lgh-'.$kind.'-'.hash('sha256', __DIR__.($_SERVER['REMOTE_ADDR'] ?? ''));
    $times = array_filter(is_file($file) ? (json_decode((string) file_get_contents($file), true) ?: []) : [], fn ($t) => is_int($t) && $t > time() - $window);
    if ($add) {
        $times[] = time();
        file_put_contents($file, json_encode(array_values($times)), LOCK_EX);
    }
    return count($times) - ($add ? 1 : 0);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405);
}
// Browsers always send Origin with a form post, so this stops other websites from posting here.
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
$host = parse_url('//'.($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
if (!$origin || $origin !== $host || !in_array($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin', ['same-origin', 'none'], true)) {
    reply(403, ['form' => 'Please send the form from our website.']);
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) {
    reply(413, ['form' => 'The form is too large. Shorten your message.']);
}
if (!empty($_POST['website'])) {
    reply(200); // hidden field filled in: a bot. Act as if it worked.
}
[$v, $errors] = validate($_POST);
if ($errors) {
    reply(422, $errors);
}

if (attempts('try', 600) >= 10) {
    reply(429, ['form' => 'Too many attempts. Wait 10 minutes, or message us on WhatsApp.']);
}
if (attempts('sent', 30) >= 1) {
    reply(429, ['form' => 'You sent an enquiry a moment ago. Wait 30 seconds before sending another.']);
}
if (attempts('sent', 3600) >= 5) {
    reply(429, ['form' => 'You have sent 5 enquiries this hour. We will reply soon, or message us on WhatsApp.']);
}
attempts('try', 600, true);
try {
    $captcha = captcha_check($v['captcha_token'], $v['captcha']);
} catch (Throwable $e) {
    error_log('Captcha: '.$e->getMessage());
    reply(500, ['form' => 'Your enquiry could not be sent. Please use WhatsApp or email below. Your details are still in the form.']);
}
if ($captcha !== '') {
    reply(422, ['captcha' => $captcha]);
}

$labels = ['trip' => 'Trip', 'name' => 'Name', 'email' => 'Email', 'phone' => 'Phone', 'start' => 'Start date', 'end' => 'Departure date', 'people' => 'Number of people', 'message' => 'Requirements'];
$body = '';
foreach ($labels as $field => $label) {
    $body .= "$label: ".($v[$field] !== '' ? $v[$field] : 'not given')."\n";
}
// Referer is same-site here (Origin was checked above); keep only the path, one line
$page = preg_replace('/[\x00-\x1F\x7F]+/', '', (string) parse_url($_SERVER['HTTP_REFERER'] ?? '', PHP_URL_PATH));
$body .= "\n---\nSent from the website enquiry form ($host".($page ?: '/').")\n";
// shortcut: PHP mail(), which some hosts block or send to spam. Move to SMTP (PHPMailer) if enquiries go missing.
$sent = @mail(MAIL_TO, mb_encode_mimeheader('Website enquiry: '.($v['trip'] ?: 'general').' from '.$v['name'], 'UTF-8'), $body, ['From' => MAIL_FROM, 'Reply-To' => $v['email'], 'Content-Type' => 'text/plain; charset=UTF-8'], '-f'.MAIL_FROM); // -f: envelope sender on our domain, so Gmail's SPF check passes
if (!$sent && PHP_SAPI === 'cli-server') {
    $sent = true; // `php -S` on your own computer has no mail server: print the email in its terminal instead
    error_log("Enquiry email (not sent, local server):\n$body");
}
if (!$sent) {
    error_log('Enquiry email could not be sent');
    reply(500, ['form' => 'Your enquiry could not be sent. Please use WhatsApp or email below. Your details are still in the form.']);
}
attempts('sent', 3600, true);
reply(200);

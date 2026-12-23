<?php
// Checks an enquiry from the website and emails it to the office. Nothing is stored. Needs PHP 8.1+ with mbstring.
declare(strict_types=1);

const MAIL_TO = 'info@letsgohimalaya.com';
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
    foreach (['trip', 'name', 'email', 'phone', 'start', 'end', 'people', 'message'] as $field) {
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
    }
    if (!filter_var($v['email'], FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Enter an email address like name@example.com.';
    }
    if (!preg_match('/^\+?[\d\s().-]{7,20}$/', $v['phone']) || strlen(preg_replace('/\D/', '', $v['phone'])) < 7) {
        $errors['phone'] = 'Enter a phone number with at least 7 digits, including the country code.';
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
    }
    return [$v, $errors];
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405);
}
// Browsers always send Origin with a form post, so this stops other websites from posting here.
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
$host = parse_url('//'.($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
if (!$origin || $origin !== $host) {
    reply(403, ['form' => 'Please send the form from our website.']);
}
if (!empty($_POST['website'])) {
    reply(200); // hidden field filled in: a bot. Act as if it worked.
}
[$v, $errors] = validate($_POST);
if ($errors) {
    reply(422, $errors);
}

// shortcut: one enquiry per 30 seconds per visitor, kept in the temp folder. Add a CAPTCHA if spam gets through.
$stamp = sys_get_temp_dir().'/enquiry-'.hash('sha256', __DIR__.($_SERVER['REMOTE_ADDR'] ?? ''));
if (is_file($stamp) && time() - filemtime($stamp) < 30) {
    reply(429, ['form' => 'You sent an enquiry a moment ago. Wait 30 seconds before sending another.']);
}

$labels = ['trip' => 'Trip', 'name' => 'Name', 'email' => 'Email', 'phone' => 'Phone', 'start' => 'Start date', 'end' => 'Departure date', 'people' => 'Number of people', 'message' => 'Requirements'];
$body = '';
foreach ($labels as $field => $label) {
    $body .= "$label: ".($v[$field] !== '' ? $v[$field] : 'not given')."\n";
}
// shortcut: PHP mail(), which some hosts block or send to spam. Move to SMTP (PHPMailer) if enquiries go missing.
$sent = @mail(MAIL_TO, mb_encode_mimeheader('Website enquiry: '.($v['trip'] ?: 'general').' from '.$v['name'], 'UTF-8'), $body, ['From' => MAIL_FROM, 'Reply-To' => $v['email'], 'Content-Type' => 'text/plain; charset=UTF-8']);
if (!$sent) {
    error_log('Enquiry email could not be sent');
    reply(500, ['form' => 'Your enquiry could not be sent. Please use WhatsApp or email below. Your details are still in the form.']);
}
touch($stamp);
reply(200);

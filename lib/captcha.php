<?php
// Self-hosted captcha: 5 digits drawn as jittered SVG strokes (no <text> a bot can read). Stateless signed token,
// each token works once, expires after 10 minutes and must not be solved in under 3 seconds (bots answer instantly).
declare(strict_types=1);

const CAPTCHA_TTL = 600;
const CAPTCHA_MIN_SECONDS = 3;

function captcha_secret(): string
{
    if ($env = getenv('CAPTCHA_SECRET')) {
        return $env;
    }
    $file = __DIR__.'/.captcha-secret'; // .htaccess never serves lib/ or dotfiles
    if (!is_file($file)) {
        if (@file_put_contents($file, bin2hex(random_bytes(32)), LOCK_EX) === false) {
            throw new RuntimeException('Cannot write lib/.captcha-secret; set CAPTCHA_SECRET instead');
        }
        @chmod($file, 0600);
    }
    return trim((string) file_get_contents($file));
}

function captcha_b64(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }

/** @return array{token: string, image: string} */
function captcha_new(): array
{
    $answer = '';
    for ($i = 0; $i < 5; $i++) {
        $answer .= (string) random_int(0, 9);
    }
    $payload = captcha_b64(json_encode(['t' => time(), 'n' => bin2hex(random_bytes(12))]));
    $token = $payload.'.'.captcha_b64(hash_hmac('sha256', "$payload|$answer", captcha_secret(), true));
    return ['token' => $token, 'image' => 'data:image/svg+xml;base64,'.base64_encode(captcha_svg($answer))];
}

/** Returns an error message, or '' when the answer is right. Burns the token either way. */
function captcha_check(string $token, string $answer): string
{
    $answer = preg_replace('/\D/', '', $answer);
    $parts = explode('.', $token);
    $data = count($parts) === 2 ? json_decode((string) base64_decode(strtr($parts[0], '-_', '+/')), true) : null;
    if (!is_array($data) || !is_int($data['t'] ?? null) || !is_string($data['n'] ?? null) || !preg_match('/^[a-f0-9]{24}$/', $data['n'])) {
        return 'The security check has expired. Type the new code.';
    }
    $used = sys_get_temp_dir().'/lgh-captcha-'.hash('sha256', __DIR__.$data['n']);
    if (is_file($used) || time() - $data['t'] > CAPTCHA_TTL) {
        return 'The security check has expired. Type the new code.';
    }
    @touch($used);
    if (!hash_equals(captcha_b64(hash_hmac('sha256', "$parts[0]|$answer", captcha_secret(), true)), $parts[1])) {
        return 'The code did not match. Type the new code.';
    }
    if (time() - $data['t'] < CAPTCHA_MIN_SECONDS) {
        return 'That was too quick. Type the new code.';
    }
    foreach (glob(sys_get_temp_dir().'/lgh-captcha-*') ?: [] as $old) { // tidy burned tokens older than the TTL
        if (filemtime($old) < time() - CAPTCHA_TTL) {
            @unlink($old);
        }
    }
    return '';
}

function captcha_svg(string $digits): string
{
    // Strokes on a 10 x 16 grid
    $glyphs = [
        ['1,1 9,1 9,15 1,15 1,1', '1,15 9,1'], ['3,4 6,1 6,15', '3,15 9,15'], ['1,3 3,1 8,1 9,3 9,6 1,15 9,15'],
        ['1,1 9,1 5,7 9,10 9,13 7,15 1,15'], ['7,15 7,1 1,10 9,10'], ['9,1 1,1 1,7 7,7 9,9 9,13 7,15 1,15'],
        ['8,1 3,1 1,4 1,15 9,15 9,8 1,8'], ['1,1 9,1 4,15'], ['1,1 9,1 9,7 1,7 1,1', '1,7 9,7 9,15 1,15 1,7'], ['9,8 1,8 1,1 9,1 9,15 2,15'],
    ];
    $r = fn (float $a, float $b) => $a + (random_int(0, 1000) / 1000) * ($b - $a);
    $colors = ['#15435a', '#1f6483', '#93163b', '#0a2331', '#b51f4b'];
    $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="56" viewBox="0 0 180 56"><rect width="180" height="56" fill="#eef5f8"/>';
    for ($i = 0; $i < 7; $i++) { // noise curves behind and across the digits
        $svg .= sprintf('<path d="M%.1f %.1f C%.1f %.1f %.1f %.1f %.1f %.1f" fill="none" stroke="%s" stroke-width="%.1f" opacity=".55"/>',
            $r(0, 20), $r(5, 51), $r(30, 90), $r(-20, 76), $r(90, 150), $r(-20, 76), $r(160, 180), $r(5, 51), $colors[array_rand($colors)], $r(0.8, 2));
    }
    foreach (str_split($digits) as $i => $d) {
        $svg .= sprintf('<g transform="translate(%.1f %.1f) rotate(%.1f 5 8) scale(%.2f)" fill="none" stroke="%s" stroke-width="%.2f" stroke-linecap="round" stroke-linejoin="round">',
            14 + $i * 32 + $r(-4, 4), $r(6, 14), $r(-22, 22), $r(2, 2.4), $colors[array_rand($colors)], $r(0.9, 1.3));
        foreach ($glyphs[(int) $d] as $line) {
            $points = array_map(fn ($p) => implode(',', array_map(fn ($c) => round((float) $c + $r(-0.6, 0.6), 1), explode(',', $p))), explode(' ', $line));
            $svg .= '<polyline points="'.implode(' ', $points).'"/>';
        }
        $svg .= '</g>';
    }
    for ($i = 0; $i < 30; $i++) {
        $svg .= sprintf('<circle cx="%.1f" cy="%.1f" r="%.1f" fill="%s" opacity=".6"/>', $r(0, 180), $r(0, 56), $r(0.6, 1.6), $colors[array_rand($colors)]);
    }
    return $svg.'</svg>';
}

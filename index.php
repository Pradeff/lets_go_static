<?php
// Front controller, routing like the Next.js App Router:
//   /tours/goecha-la-trek/  ->  app/tours/[slug]/page.php with $params['slug'] = 'goecha-la-trek'
//   /sitemap.xml            ->  app/sitemap.xml.php (sends its own output, no layout)
// A page sets $metadata and prints its HTML; app/layout.php wraps it. notFound() shows app/not-found.php with a 404.
declare(strict_types=1);

const ROOT = __DIR__;
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if (PHP_SAPI === 'cli-server' && preg_match('#^/(assets|photos|videos|api)/#', $path) && is_file(ROOT.$path)) {
    return false; // `php -S` serves photos, CSS and api/enquiry.php itself
}

require ROOT.'/lib/content.php';
require ROOT.'/lib/photos.php';
require ROOT.'/lib/icons.php';
require ROOT.'/lib/seo.php';
foreach (glob(ROOT.'/components/*.php') as $component) {
    require $component;
}

final class NotFound extends Exception {}
function notFound(): never { throw new NotFound(); }

/** @return array{0: string, 1: array<string,string>}|null the page file and its [slug] values */
function route(string $path): ?array
{
    if (preg_match('#^/([a-z]+\.(xml|txt|webmanifest))$#', $path, $m)) {
        return is_file($file = ROOT."/app/$m[1].php") ? [$file, []] : null;
    }
    $dir = ROOT.'/app';
    $params = [];
    foreach (array_filter(explode('/', $path), 'strlen') as $segment) {
        if (!preg_match('/^[a-z0-9-]+$/', $segment)) {
            return null;
        }
        if (is_dir("$dir/$segment")) {
            $dir .= "/$segment";
            continue;
        }
        $dynamic = array_values(array_filter(scandir($dir), fn ($d) => preg_match('/^\[\w+\]$/', $d)))[0] ?? null;
        if (!$dynamic) {
            return null;
        }
        $params[trim($dynamic, '[]')] = $segment;
        $dir .= "/$dynamic";
    }
    return is_file("$dir/page.php") ? ["$dir/page.php", $params] : null;
}

// Apache sends removed WordPress pages ([G] in .htaccess) here as a 410 error document
$removed = ($_SERVER['REDIRECT_STATUS'] ?? '') === '410';
[$file, $params] = $removed ? [null, []] : (route($path) ?? [null, []]);

if ($file && str_ends_with($file, '.php') && !str_ends_with($file, 'page.php')) {
    require $file;
    exit;
}
if ($file && !str_ends_with($path, '/')) {
    $query = $_SERVER['QUERY_STRING'] ?? '';
    header('Location: '.$path.'/'.($query !== '' ? "?$query" : ''), true, 301);
    exit;
}

$metadata = [];
ob_start();
try {
    if (!$file) {
        notFound();
    }
    require $file;
} catch (NotFound) {
    ob_clean();
    http_response_code($removed ? 410 : 404);
    require ROOT.'/app/not-found.php';
}
$children = ob_get_clean();
require ROOT.'/app/layout.php';

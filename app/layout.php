<?php
// The root layout: <head>, header, footer and floating buttons around each page ($children).
$m = $metadata + ['description' => "{$site['company']}: government-registered treks, tours and adventure trips in Sikkim, Darjeeling, Nepal and Bhutan from Gangtok."];
$title = match (true) {
    !isset($m['title']) => "Sikkim, Darjeeling, Nepal and Bhutan Tours and Treks | {$site['name']}",
    $path === '/' => $m['title'], // like Next.js, the root page's own title skips the layout's "%s | site" template
    default => "{$m['title']} | {$site['name']}",
};

$listed = array_filter($tours, fn ($t) => empty($t['canonical']));
$tourLinks = fn (callable $keep) => array_values(array_map(fn ($t) => ['label' => $t['title'], 'href' => "/tours/{$t['slug']}/"], array_filter($listed, $keep)));
$typeName = fn ($slug) => find($tourTypes, $slug)['name'];
$menu = [
    ['label' => 'Destinations', 'items' => [
        ...array_map(fn ($d) => ['label' => $d['title'], 'href' => "/destinations/{$d['slug']}/", 'items' => $tourLinks(fn ($t) => $t['dest'][0] === $d['slug'])], $destinations),
        ['label' => 'All destinations', 'href' => '/destinations/'],
    ]],
    ['label' => 'Trips', 'mega' => true, 'items' => [
        ...array_map(fn ($slug) => ['label' => $typeName($slug), 'href' => "/tours/type/$slug/", 'items' => $tourLinks(fn ($t) => in_array($slug, $t['types'], true))], ['trekking', 'tours', 'culture-tours']),
        ['label' => 'More ways to travel', 'href' => '/tours/', 'items' => [
            ['label' => 'All trips', 'href' => '/tours/'], ['label' => 'One-day private tour', 'href' => '/private-day-tour/'],
            ...array_map(fn ($slug) => ['label' => $typeName($slug), 'href' => "/tours/type/$slug/"], ['camping', 'adventure']),
        ]],
    ]],
    ['label' => 'Activities', 'items' => [...array_map(fn ($a) => ['label' => $a['title'], 'href' => adventurePath($a['slug'])], $adventures), ['label' => 'All activities', 'href' => '/activities/']]],
    ['label' => 'Gallery', 'href' => '/gallery/'],
    ['label' => 'About us', 'href' => '/about-us/'],
    ['label' => 'Contact', 'href' => '/contact/'],
];

$company = [
    '@type' => 'TravelAgency', '@id' => absolute('/#company'), 'name' => $site['company'], 'alternateName' => $site['name'], 'url' => absolute('/'), 'logo' => photoUrl('logo'), 'image' => photoUrl('kanchenjunga'),
    'email' => $site['email'], 'telephone' => array_column($site['phones'], 'tel'), 'identifier' => $site['registration'], 'areaServed' => array_column($destinations, 'title'),
    'address' => ['@type' => 'PostalAddress', 'streetAddress' => 'Below Titanic Park, NH 10', 'addressLocality' => 'Gangtok', 'addressRegion' => 'Sikkim', 'addressCountry' => 'IN'],
    'sameAs' => [$site['facebook'], $site['instagram'], $site['tripadvisor']],
];
$asset = fn ($file) => "/assets/$file?v=".filemtime(ROOT."/assets/$file");
?>
<!DOCTYPE html>
<html lang="en-IN" data-theme="system">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0a2331">
<script>try{const t=localStorage.theme;if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}</script>
<title><?= e($title) ?></title>
<meta name="description" content="<?= e($m['description']) ?>">
<meta name="application-name" content="<?= e($site['name']) ?>">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="robots" content="index, follow">
<meta name="googlebot" content="index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1">
<meta name="category" content="travel">
<?php if (isset($m['canonical'])): ?><link rel="canonical" href="<?= e(absolute($m['canonical'])) ?>">
<?php endif ?>
<meta name="format-detection" content="telephone=no, address=no, email=no">
<?php if (isset($m['path'])): ?>
<meta property="og:title" content="<?= e($m['title']) ?>">
<meta property="og:description" content="<?= e($m['description']) ?>">
<meta property="og:url" content="<?= e(absolute($m['path'])) ?>">
<meta property="og:site_name" content="<?= e($site['name']) ?>">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="<?= e(photoUrl($m['image'])) ?>">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e($m['title']) ?>">
<meta name="twitter:description" content="<?= e($m['description']) ?>">
<meta name="twitter:image" content="<?= e(photoUrl($m['image'])) ?>">
<?php endif ?>
<link rel="icon" href="<?= e(photo('logo')['src']) ?>">
<link rel="apple-touch-icon" href="<?= e(photo('logo')['src']) ?>">
<link rel="preload" href="/assets/fonts/red-hat-display-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/red-hat-text-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= $asset('app.css') ?>">
<script src="<?= $asset('app.js') ?>" defer></script>
<?php /* Prerender a page when the visitor points at its link, so it opens instantly, like Next.js's <Link> prefetch */ ?>
<script type="speculationrules">{"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/api/*"}},{"not":{"href_matches":"/*\\?*"}}]},"eagerness":"eager"}],"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/api/*"}},{"not":{"href_matches":"/*\\?*"}}]},"eagerness":"moderate"}]}</script>
</head>
<body>
<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-paper focus:px-6 focus:py-3">Skip to content</a>
<?php header_nav($menu) ?>
<main id="main" tabindex="-1" class="outline-none"><?= $children ?></main>
<?php footer() ?>
<a href="<?= e(whatsappLink()) ?>" target="_blank" rel="noopener" aria-label="Message us on WhatsApp" class="fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-full bg-[#0f7a40] text-white shadow-lg hover:bg-[#0b6033]"><?= brand('whatsapp', 'size-6') ?></a>
<button type="button" data-back-to-top aria-label="Back to top" tabindex="-1" aria-hidden="true" class="fixed right-4 bottom-20 z-30 grid size-11 place-items-center rounded-full bg-lake-950 text-white shadow-lg transition hover:bg-lake-800 pointer-events-none translate-y-2 opacity-0"><?= icon('arrow-up', 'size-5') ?></button>
<?= jsonLd($company) ?>
<?= jsonLd(['@type' => 'WebSite', '@id' => absolute('/#website'), 'name' => $site['name'], 'alternateName' => $site['company'], 'url' => absolute('/'), 'inLanguage' => 'en-IN', 'publisher' => companyRef()]) ?>
</body>
</html>

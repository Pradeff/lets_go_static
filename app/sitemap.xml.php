<?php
$pages = [
    ['/', ['kanchenjunga'], 1], ['/tours/', [], 0.9], ['/destinations/', [], 0.9], ['/activities/', ['rafting'], 0.8], ['/private-day-tour/', [], 0.8],
    ...array_map(fn ($p) => [$p, [], 0.5], ['/about-us/', '/gallery/', '/gallery/tsomgo-group-tour/', '/contact/', '/faq/']),
    ...array_map(fn ($p) => [$p, [], 0.2], ['/booking-terms/', '/how-to-pay/', '/privacy-policy/']),
    ...array_map(fn ($d) => ["/destinations/{$d['slug']}/", [$d['image']], 0.9], $destinations),
    ...array_map(fn ($t) => ["/tours/type/{$t['slug']}/", [$t['image']], 0.7], $tourTypes),
    ...array_map(fn ($t) => ["/tours/{$t['slug']}/", [$t['image'], ...($t['photos'] ?? [])], 0.8], array_filter($tours, fn ($t) => empty($t['canonical']))),
    ...array_map(fn ($a) => [adventurePath($a['slug']), [$a['image']], 0.7], $adventures),
];
header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">', "\n";
foreach ($pages as [$page, $images, $priority]) {
    echo "<url>\n<loc>", e(absolute($page)), "</loc>\n";
    foreach ($images as $image) {
        echo "<image:image>\n<image:loc>", e(photoUrl($image)), "</image:loc>\n</image:image>\n";
    }
    echo "<priority>$priority</priority>\n</url>\n";
}
echo '</urlset>', "\n";

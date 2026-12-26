<?php
header('Content-Type: application/manifest+json');
echo json_encode(['name' => "{$site['name']} – {$site['company']}", 'short_name' => $site['name'], 'start_url' => '/', 'display' => 'browser', 'background_color' => '#ffffff', 'theme_color' => '#0a2331',
    'icons' => [['src' => photo('logo')['src'], 'sizes' => 'any', 'type' => 'image/webp']]], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

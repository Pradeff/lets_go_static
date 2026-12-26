<?php
// Responsive <img> tags for the photos in data/photos.json. Sizes come from data/photo-sizes.json, written by `npm run images`.
declare(strict_types=1);

const OLD_SITE = 'https://www.letsgohimalaya.com/';

/** Until the photos are downloaded, the old site's copy is used. */
function photo(string $key): array
{
    $info = data('photos')[$key];
    $size = data('photo-sizes')[$key] ?? null;
    if (!$size) {
        return $info + ['src' => OLD_SITE.$info['source'], 'srcset' => null, 'width' => null, 'height' => null];
    }
    [$width, $height] = $size;
    $set = array_map(fn ($w) => "/photos/$key-$w.webp {$w}w", array_filter([480, 640, 960], fn ($w) => $w < $width));
    $set[] = "/photos/$key.webp {$width}w";
    return $info + ['src' => "/photos/$key.webp", 'srcset' => implode(', ', $set), 'width' => $width, 'height' => $height];
}

function photoUrl(string $key): string
{
    $src = photo($key)['src'];
    return str_starts_with($src, 'http') ? $src : rtrim(OLD_SITE, '/').$src;
}

/** `npm run images` downloads videos together with the photos. */
function videoUrl(string $name): string
{
    return isset(data('photo-sizes')['tinjurey']) ? "/videos/$name.mp4" : OLD_SITE.'wp-content/uploads/'.($name === 'vid-1' ? '2020/05' : '2025/03')."/$name.mp4";
}

/** alt null = the photo's own description; '' = decorative. */
function img(string $name, string $sizes, string $class = '', ?string $alt = null, bool $priority = false): string
{
    $p = photo($name);
    $attrs = ['src' => $p['src'], 'srcset' => $p['srcset'], 'sizes' => $p['srcset'] ? $sizes : null, 'width' => $p['width'], 'height' => $p['height'], 'alt' => $alt ?? $p['alt'],
        'style' => isset($p['focus']) ? "object-position:{$p['focus']}" : null, 'loading' => $priority ? 'eager' : 'lazy', 'fetchpriority' => $priority ? 'high' : null,
        'decoding' => 'async', 'class' => trim("bg-lake-100 object-cover $class")];
    return '<img'.attrs($attrs).'>';
}

/** ' name="value"' for each value that is not null. */
function attrs(array $attrs): string
{
    $out = '';
    foreach ($attrs as $name => $value) {
        if ($value !== null && $value !== false) {
            $out .= $value === true ? " $name" : " $name=\"".e($value).'"';
        }
    }
    return $out;
}

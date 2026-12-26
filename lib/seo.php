<?php
// Page titles, descriptions, social tags and structured data.
declare(strict_types=1);

/** What a page puts in its <head>. Pages set $metadata = pageMeta([...]) like Next.js's `export const metadata`. */
function pageMeta(array $m): array
{
    return $m + ['image' => 'kanchenjunga', 'canonical' => $m['path'] ?? null];
}

function absolute(string $path): string
{
    return $GLOBALS['site']['url'].$path;
}

function jsonLd(array $data): string
{
    return '<script type="application/ld+json">'.json_encode(['@context' => 'https://schema.org'] + $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_THROW_ON_ERROR).'</script>';
}

function companyRef(): array
{
    return ['@id' => absolute('/#company')];
}

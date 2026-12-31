<?php
// Site content from data/*.json, and the small helpers every page uses.
declare(strict_types=1);

function data(string $name): array
{
    static $cache = [];
    return $cache[$name] ??= json_decode(file_get_contents(ROOT."/data/$name.json"), true, flags: JSON_THROW_ON_ERROR);
}

$site = data('site');
$tours = data('tours');
$destinations = data('destinations');
$adventures = data('adventures');

$tourTypes = [
    ['slug' => 'trekking', 'name' => 'Trekking', 'heading' => 'Treks in Sikkim, Darjeeling and Nepal', 'intro' => 'From a one-day forest walk above Gangtok to the high passes of Nepal.', 'image' => 'sanctuary'],
    ['slug' => 'tours', 'name' => 'Tours by road', 'heading' => 'Sightseeing tours by road', 'intro' => 'Lakes, valleys and hill towns in Sikkim, Darjeeling and Bhutan.', 'image' => 'kupup'],
    ['slug' => 'culture-tours', 'name' => 'Culture tours', 'heading' => 'Culture tours in Nepal and Bhutan', 'intro' => 'Monasteries, dzongs and mountain villages.', 'image' => 'nepal'],
    ['slug' => 'camping', 'name' => 'Camping', 'heading' => 'Treks with camping', 'intro' => 'Treks that combine tea houses with nights in camp.', 'image' => 'tshoka-camp'],
    ['slug' => 'adventure', 'name' => 'Adventure day trips', 'heading' => 'Adventure day trips', 'intro' => 'Short adventures you can do from Gangtok.', 'image' => 'tinjurey'],
];

const LENGTHS = [
    'short' => ['label' => 'Up to 6 days', 'min' => 1, 'max' => 6],
    'medium' => ['label' => '7 to 10 days', 'min' => 7, 'max' => 10],
    'long' => ['label' => 'More than 10 days', 'min' => 11, 'max' => PHP_INT_MAX],
];

/** HTML-escape. Every value from data/ goes through this. */
function e(mixed $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Item with this slug, or null. */
function find(array $list, string $slug): ?array
{
    foreach ($list as $item) {
        if ($item['slug'] === $slug) {
            return $item;
        }
    }
    return null;
}

/** Same grouping as toLocaleString("en-IN"): 1,25,000 */
function inr(int $n): string
{
    $s = (string) $n;
    return strlen($s) <= 3 ? $s : preg_replace('/\B(?=(\d{2})+$)/', ',', substr($s, 0, -3)).','.substr($s, -3);
}

assert(inr(125000) === '1,25,000' && inr(3500) === '3,500' && inr(950) === '950');

function metres(int $n): string { return inr($n).' m'; }
function rupees(int $n): string { return '₹'.inr($n); }
function tel(array $phone): string { return 'tel:'.$phone['tel']; }
/** The office sees in the subject that the email came from the website. */
function mailto(string $email): string { return "mailto:$email?subject=".rawurlencode('Enquiry from the website ('.parse_url($GLOBALS['site']['url'], PHP_URL_HOST).')'); }
function adventurePath(string $slug): string { return "/activities/$slug/"; }
function destinationTitle(string $slug): string { return find($GLOBALS['destinations'], $slug)['title']; }
function daysLabel(array $tour): string { return $tour['daysLabel'] ?? ($tour['days'] === 1 ? '1 day' : "{$tour['days']} days"); }
function plural(int $n, string $one, string $many): string { return $n === 1 ? $one : $many; }

function whatsappLink(?string $about = null): string
{
    $text = ($about ? "Hello, I would like to know more about: $about" : 'Hello, I would like to plan a trip with you.')
        ."\n\n(Sent from the website ".parse_url($GLOBALS['site']['url'], PHP_URL_HOST).')';
    return "https://wa.me/{$GLOBALS['site']['whatsapp']['number']}?text=".rawurlencode($text);
}

/** Tours in a destination or of a type, shortest first. */
function toursWhere(callable $keep): array
{
    $found = array_values(array_filter($GLOBALS['tours'], $keep));
    usort($found, fn ($a, $b) => $a['days'] <=> $b['days']);
    return $found;
}

/** What a tour card shows. */
function card(array $tour): array
{
    $highest = null;
    foreach ($tour['facts'] as $f) {
        // Only a stated highest point counts: the highest altitude in an itinerary can be lower than the pass or summit.
        if ($f['label'] === 'Highest point' && preg_match('/^([\d,]+ m)\b/', $f['value'], $m)) {
            $highest = $m[1];
        }
    }
    return $tour + [
        'place' => implode(' and ', array_map('destinationTitle', array_reverse($tour['dest']))),
        'from' => isset($tour['prices']) ? min(array_column($tour['prices'], 'amount')) : null,
        'highest' => $highest,
        'label' => daysLabel($tour),
    ];
}

/** High points passed and overnight altitudes in walking order. Empty when a tour has too few altitudes to draw. */
function elevationPoints(array $itinerary = []): array
{
    $points = [];
    foreach ($itinerary as $i => $d) {
        if (isset($d['top'])) {
            $points[] = ['day' => $i + 1, 'alt' => $d['top']['alt'], 'name' => $d['top']['name'], 'title' => $d['title']];
        }
        if (!empty($d['alt'])) {
            $points[] = ['day' => $i + 1, 'alt' => $d['alt'], 'name' => $d['stay'] ?? 'Overnight', 'title' => $d['title']];
        }
    }
    $alts = array_column($points, 'alt');
    return count($points) >= 5 && max($alts) - min($alts) > 700 ? $points : [];
}

<?php
$d = find($destinations, $params['slug']) ?? notFound();
$url = "/destinations/{$d['slug']}/";
$metadata = pageMeta(['title' => $d['seoTitle'], 'description' => "{$d['summary']} See our tours, places to visit and travel information.", 'path' => $url, 'image' => $d['image']]);
$found = toursWhere(fn ($t) => in_array($d['slug'], $t['dest'], true));

$links = function (string $title, array $items) { ?>
  <div><h3><?= $title ?></h3><ul class="mt-2 divide-y divide-lake-200 border-y border-lake-200"><?php foreach ($items as $l): ?><li><a href="<?= e($l['href']) ?>" class="flex items-center justify-between gap-4 py-3 font-semibold hover:text-rhodo-600"><?= e($l['label']) ?><?= icon('arrow-right', 'size-4 shrink-0') ?></a></li><?php endforeach ?></ul></div>
<?php };

echo jsonLd(['@type' => 'TouristDestination', 'name' => $d['title'], 'description' => $d['text'][0], 'url' => absolute($url), 'image' => photoUrl($d['image'])]);
page_hero($d['title'], [['label' => 'Destinations', 'href' => '/destinations/'], ['label' => $d['title']]], $url, $d['summary'], $d['image']);
?>
<section class="wrap section"><h2 class="mb-8"><?= count($found) ?> trips in <?= e($d['title']) ?></h2><?php tour_grid($found) ?></section>
<section class="bg-lake-50"><div class="wrap section grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-20">
  <div><h2 class="mb-4">About <?= e($d['title']) ?></h2><?php foreach ($d['text'] as $p): ?><p class="mb-4 max-w-[65ch]"><?= e($p) ?></p><?php endforeach ?><?php if (!empty($d['best'])): ?><h3 class="mt-7 mb-2">Best time to visit</h3><p class="max-w-[65ch]"><?= e($d['best']) ?></p><?php endif ?><h3 class="mt-7 mb-2">Travel information</h3><p class="max-w-[65ch]"><?= e($d['info']) ?></p></div>
  <div class="space-y-9"><?php $links('Places to visit', $d['places']) ?><?php if ($d['activities']) $links('Activities', $d['activities']) ?></div>
</div></section>

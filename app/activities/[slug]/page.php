<?php
$a = find($adventures, $params['slug']) ?? notFound();
$url = adventurePath($a['slug']);
$metadata = pageMeta(['title' => $a['title'], 'description' => $a['summary'], 'path' => $url, 'image' => $a['image']]);
$points = elevationPoints($a['itinerary'] ?? []);
$related = isset($a['related']) ? find($tours, $a['related']) : null;

echo jsonLd(['@type' => 'Service', 'name' => $a['title'], 'description' => $a['summary'], 'url' => absolute($url), 'image' => photoUrl($a['image']), 'provider' => companyRef()]);
page_hero($a['title'], [['label' => 'Activities', 'href' => '/activities/'], ['label' => $a['title']]], $url, $a['summary'], $a['image']);
?>
<div class="wrap max-w-4xl space-y-12 pt-14">
  <div class="space-y-4 text-lg"><?php foreach ($a['text'] as $p): ?><p><?= e($p) ?></p><?php endforeach ?></div>
  <?php if (isset($a['facts'])): ?><dl class="grid gap-3 sm:grid-cols-3"><?php foreach ($a['facts'] as $f): ?><div class="rounded-card bg-lake-50 p-5"><dt class="text-stone"><?= e($f['label']) ?></dt><dd class="font-bold"><?= e($f['value']) ?></dd></div><?php endforeach ?></dl><?php endif ?>
  <?php foreach ($a['sections'] ?? [] as $s): ?><section><h2 class="mb-3"><?= e($s['title']) ?></h2><?php foreach ($s['text'] as $p): ?><p><?= e($p) ?></p><?php endforeach ?></section><?php endforeach ?>
  <?php if (isset($a['table'])): $table = $a['table'] ?><section><h2 class="mb-5"><?= e($table['caption']) ?></h2><div class="overflow-x-auto rounded-card border border-lake-100"><table class="w-full text-left"><thead class="bg-lake-50"><tr><?php foreach ($table['head'] as $h): ?><th scope="col" class="px-5 py-3"><?= e($h) ?></th><?php endforeach ?></tr></thead><tbody><?php foreach ($table['rows'] as $r): ?><tr class="border-t border-lake-100"><?php foreach ($r as $c): ?><td class="px-5 py-3"><?= e($c) ?></td><?php endforeach ?></tr><?php endforeach ?></tbody></table></div></section><?php endif ?>
  <?php if ($points): ?><section><h2 class="mb-5">How high you go</h2><?php elevation($points) ?></section><?php endif ?>
  <?php if (isset($a['itinerary'])): ?><section><h2 class="mb-7">Day by day</h2><?php itinerary($a['itinerary']) ?></section><?php endif ?>
  <?php if (isset($a['species'])): ?><section><h2 class="mb-5">Birds seen at each place</h2><div class="divide-y divide-lake-200 border-y border-lake-200"><?php foreach ($a['species'] as $i => $s): ?><details<?= $i ? '' : ' open' ?>><summary class="py-4 text-lg font-semibold"><?= e($s['place']) ?> <span class="text-base font-normal text-stone"><?= count($s['birds']) ?> species</span></summary><?php if ($s['note']): ?><p class="mb-3"><?= e($s['note']) ?></p><?php endif ?><ul class="mb-6 columns-2 gap-8 pl-5 [&>li]:list-disc sm:columns-3"><?php foreach ($s['birds'] as $b): ?><li><?= e($b) ?></li><?php endforeach ?></ul></details><?php endforeach ?></div></section><?php endif ?>
  <?php if ($related): ?><section><h2 class="mb-6">Birding tour</h2><?php tour_card($related, 'max-w-96') ?></section><?php endif ?>
</div>
<?php enquiry_section($a['title']) ?>

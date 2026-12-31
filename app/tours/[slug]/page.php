<?php
$t = find($tours, $params['slug']) ?? notFound();
$url = "/tours/{$t['slug']}/";
$metadata = pageMeta(['title' => "{$t['title']} (".daysLabel($t).')', 'description' => $t['summary'], 'path' => $url, 'image' => $t['image'], 'canonical' => '/tours/'.($t['canonical'] ?? $t['slug']).'/']);

$points = elevationPoints($t['itinerary']);
$hasInfo = isset($t['included']) || isset($t['permits']) || isset($t['notes']);
$related = array_filter($tours, fn ($x) => $x['slug'] !== $t['slug'] && empty($x['canonical']) && $x['slug'] !== ($t['canonical'] ?? null) && array_intersect($x['dest'], $t['dest']));
usort($related, fn ($a, $b) => abs($a['days'] - $t['days']) <=> abs($b['days'] - $t['days']));
$sections = array_filter([
    'overview' => 'Overview', 'elevation' => $points ? 'Elevation' : null, 'itinerary' => $t['itinerary'] ? (isset($t['itineraryTitle']) ? 'Routes' : 'Itinerary') : null,
    'info' => $hasInfo ? 'Good to know' : null, 'photos' => isset($t['photos']) ? 'Photos' : null, 'enquiry' => 'Enquire',
]);
$prices = isset($t['prices']) ? array_column($t['prices'], 'amount') : [];

echo jsonLd(['@type' => 'TouristTrip', 'name' => $t['title'], 'description' => $t['summary'], 'url' => absolute($url), 'image' => photoUrl($t['image']), 'provider' => companyRef()]
    + ($t['itinerary'] && !isset($t['step']) ? ['itinerary' => ['@type' => 'ItemList', 'numberOfItems' => count($t['itinerary']), 'itemListElement' => array_map(fn ($d, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $d['title']], $t['itinerary'], array_keys($t['itinerary']))]] : [])
    + ($prices ? ['offers' => ['@type' => 'AggregateOffer', 'priceCurrency' => 'INR', 'lowPrice' => min($prices), 'highPrice' => max($prices)]] : []));
page_hero($t['title'], [['label' => 'Trips', 'href' => '/tours/'], ['label' => destinationTitle($t['dest'][0]), 'href' => "/destinations/{$t['dest'][0]}/"], ['label' => $t['title']]], $url, $t['summary'], $t['image'],
    '<ul class="mt-6 flex flex-wrap gap-2 font-semibold [&>li]:flex [&>li]:items-center [&>li]:gap-2 [&>li]:rounded-full [&>li]:bg-paper [&>li]:px-4 [&>li]:py-1.5 [&>li]:text-ink [&_svg]:size-4 [&_svg]:text-accent"><li>'.icon('calendar-days').e(daysLabel($t)).'</li><li>'.icon('map-pin').e(card($t)['place']).'</li></ul>');
?>
<?php /* Small screens: a row of pills that scrolls sideways. Large: a frosted bar that sticks under the header. app.js marks the section in view with aria-current */ ?>
<nav data-toc aria-label="On this page" class="wrap pt-3 lg:sticky lg:top-[4.75rem] lg:z-30"><ul class="no-scrollbar relative flex snap-x gap-2 overflow-x-auto py-1 lg:w-fit lg:max-w-full lg:gap-1 lg:rounded-full lg:border lg:border-lake-100 lg:bg-lake-50/85 lg:p-1 lg:shadow-[0_10px_28px_-16px_rgb(10_35_49/0.5)] lg:backdrop-blur-md"><?php foreach ($sections as $id => $label): ?><li class="snap-start"><a href="#<?= $id ?>" class="flex min-h-11 items-center rounded-full bg-lake-50 px-4 font-semibold whitespace-nowrap text-stone transition-colors hover:text-ink lg:bg-transparent lg:hover:bg-paper aria-current:bg-ink aria-current:text-paper lg:aria-current:bg-ink"><?= $label ?></a></li><?php endforeach ?></ul></nav>
<div class="wrap grid gap-12 pt-10 lg:grid-cols-[1fr_21rem] lg:gap-16">
  <div class="min-w-0 space-y-14">
    <section id="overview"><h2 class="mb-4">Overview</h2><?php foreach ($t['overview'] as $p): ?><p class="mb-4 max-w-[65ch]"><?= e($p) ?></p><?php endforeach ?><?php if (isset($t['highlights'])): ?><h3 class="mt-6">Highlights</h3><?= ticks($t['highlights']) ?><?php endif ?></section>
    <?php if ($points): ?><section id="elevation"><h2 class="mb-5">How high you go</h2><?php elevation($points) ?></section><?php endif ?>
    <?php if ($t['itinerary']): ?><section id="itinerary"><h2 class="mb-7"><?= e($t['itineraryTitle'] ?? 'Day by day') ?></h2><?php itinerary($t['itinerary'], $t['step'] ?? 'Day') ?></section><?php endif ?>
    <?php if ($hasInfo): ?>
      <section id="info"><h2 class="mb-4">Good to know</h2>
        <?php if (isset($t['included'])): ?><h3>Included</h3><?= ticks($t['included']) ?><?php endif ?>
        <?php if (isset($t['permits'])): ?><h3 class="mt-6">Papers for your permit</h3><dl class="mt-3 grid gap-3 sm:grid-cols-2"><?php foreach ($t['permits'] as $p): ?><div class="rounded-card bg-lake-50 p-5"><dt class="font-bold"><?= e($p['label']) ?></dt><dd class="mt-1"><?= e($p['value']) ?></dd></div><?php endforeach ?></dl><?php endif ?>
        <?php if (isset($t['notes'])): ?><ul class="mt-3 list-disc space-y-2 pl-5"><?php foreach ($t['notes'] as $n): ?><li><?= e($n) ?></li><?php endforeach ?></ul><?php endif ?>
      </section>
    <?php endif ?>
    <?php if (isset($t['photos'])): ?><section id="photos"><h2 class="mb-5">Photos</h2><?php gallery($t['photos']) ?></section><?php endif ?>
    <?php if (isset($t['videos'])): ?><section><h2 class="mb-5">Videos</h2><div class="grid gap-3 sm:grid-cols-2"><?php foreach ($t['videos'] as $i => $v): ?><video controls preload="none" playsinline poster="<?= e(photo($t['image'])['src']) ?>" src="<?= e(videoUrl($v)) ?>" aria-label="<?= e($t['title']) ?>, video <?= $i + 1 ?>" class="aspect-video w-full rounded-card bg-lake-950"></video><?php endforeach ?></div></section><?php endif ?>
  </div>
  <aside class="max-lg:order-first">
    <div class="rounded-panel border border-lake-100 p-5 shadow-[0_24px_50px_-36px_rgb(10_35_49/0.6)] lg:sticky lg:top-36">
      <?php if (isset($t['prices'])): ?><dl class="space-y-3"><?php foreach ($t['prices'] as $p): ?><div><dt class="text-stone"><?= e($p['group']) ?></dt><dd><strong class="font-display text-3xl font-extrabold"><?= rupees($p['amount']) ?></strong> per person</dd></div><?php endforeach ?></dl>
      <?php else: ?><p class="font-display text-xl leading-snug font-extrabold">Ask us for a price for your dates and group size</p><?php endif ?>
      <dl class="my-5 divide-y divide-lake-100 border-y border-lake-100"><?php foreach ($t['facts'] as $f): ?><div class="flex justify-between gap-6 py-2.5"><dt class="text-stone"><?= e($f['label']) ?></dt><dd class="text-right font-semibold"><?= e($f['value']) ?></dd></div><?php endforeach ?></dl>
      <div class="grid gap-2.5"><a href="#enquiry" class="btn-primary">Enquire about this trip</a><a href="<?= e(whatsappLink($t['title'])) ?>" target="_blank" rel="noopener" class="btn-outline"><?= brand('whatsapp') ?>Ask on WhatsApp</a></div>
    </div>
  </aside>
</div>
<?php enquiry_section($t['title']) ?>
<section class="wrap pb-14 lg:pb-20"><?php section_head('Similar trips', href: '/tours/', linkText: 'All trips') ?><?php tour_grid(array_slice($related, 0, 3)) ?></section>

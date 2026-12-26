<?php
// Small server-rendered building blocks shared by several pages.

/** Page title area with breadcrumbs. $children is extra HTML under the intro. */
function page_hero(string $title, array $crumbs, string $path, ?string $intro = null, ?string $photo = null, string $children = ''): void
{
    $trail = [['label' => 'Home', 'href' => '/'], ...$crumbs];
    echo jsonLd(['@type' => 'BreadcrumbList', 'itemListElement' => array_map(fn ($c, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $c['label'], 'item' => absolute($c['href'] ?? $path)], $trail, array_keys($trail))]); ?>
<div class="-mt-[3.875rem] p-1.5 sm:-mt-[4.125rem] sm:p-3">
  <div class="relative isolate flex items-end overflow-hidden rounded-panel <?= $photo ? 'min-h-[19rem] bg-lake-950 text-white sm:min-h-[22rem] lg:min-h-[26rem]' : 'bg-lake-50' ?>">
    <?php if ($photo): ?><?= img($photo, '100vw', 'absolute inset-0 -z-10 size-full', '', true) ?><div class="absolute inset-0 -z-10 bg-linear-to-t from-lake-950/90 via-lake-950/45 to-lake-950/5"></div><?php endif ?>
    <div class="wrap pt-24 pb-6 lg:pb-10">
      <nav aria-label="Breadcrumb">
        <ol class="mb-3 flex flex-wrap gap-x-2 text-sm">
          <?php foreach ($trail as $i => $c): ?><li class="flex gap-2"><?= $i > 0 ? '<span aria-hidden="true" class="opacity-60">/</span>' : '' ?><?= isset($c['href']) ? '<a href="'.e($c['href']).'" class="underline underline-offset-4">'.e($c['label']).'</a>' : '<span aria-current="page">'.e($c['label']).'</span>' ?></li><?php endforeach ?>
        </ol>
      </nav>
      <h1 class="max-w-[20ch]"><?= e($title) ?></h1>
      <?php if ($intro): ?><p class="mt-3 max-w-2xl sm:text-lg"><?= e($intro) ?></p><?php endif ?>
      <?= $children ?>
    </div>
  </div>
</div>
<?php }

function section_head(string $title, ?string $text = null, ?string $href = null, ?string $linkText = null): void
{ ?>
    <div class="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div><h2><?= e($title) ?></h2><?php if ($text): ?><p class="mt-2 max-w-2xl text-stone"><?= e($text) ?></p><?php endif ?></div>
      <?php if ($href): ?><a href="<?= e($href) ?>" class="link"><?= e($linkText) ?></a><?php endif ?>
    </div>
<?php }

function tour_card(array $tour, string $class = '', bool $priority = false): void
{
    $c = card($tour); ?>
    <article class="group relative flex flex-col <?= $class ?>">
      <div class="relative aspect-[4/3] overflow-hidden rounded-card">
        <?= img($c['image'], '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 85vw', 'size-full transition-transform duration-500 group-hover:scale-[1.04]', '', $priority) ?>
        <p class="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-bold"><?= icon('calendar-days', 'size-4 text-rhodo-600') ?><?= e($c['label']) ?></p>
      </div>
      <h3 class="mt-3"><a href="/tours/<?= e($c['slug']) ?>/" class="after:absolute after:inset-0 group-hover:text-rhodo-600"><?= e($c['title']) ?></a></h3>
      <ul class="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem] text-stone">
        <li class="flex items-center gap-1.5"><?= icon('map-pin', 'size-4') ?><?= e($c['place']) ?></li>
        <?php if ($c['highest']): ?><li class="flex items-center gap-1.5"><?= icon('mountain-snow', 'size-4') ?>Up to <?= e($c['highest']) ?></li><?php endif ?>
      </ul>
      <p class="mt-1.5 line-clamp-2 text-[0.95rem]"><?= e($c['summary']) ?></p>
      <p class="mt-auto pt-2 text-[0.95rem]"><?= $c['from'] ? 'From <strong class="text-lg">'.rupees($c['from']).'</strong> per person' : '<span class="font-semibold text-stone">Price on request</span>' ?></p>
    </article>
<?php }

/** Tour cards in the usual three-column grid. */
function tour_grid(array $list, bool $firstPriority = false): void
{
    echo '<div class="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">';
    foreach ($list as $i => $t) {
        tour_card($t, priority: $firstPriority && !$i);
    }
    echo '</div>';
}

function faqs(?int $limit = null): void
{ ?>
    <div class="divide-y divide-lake-200 border-y border-lake-200">
      <?php foreach (array_slice(data('faqs'), 0, $limit) as $f): ?>
        <details class="group">
          <summary class="flex list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden"><?= e($f['question']) ?><?= icon('plus', 'size-5 shrink-0 text-rhodo-600 transition-transform group-open:rotate-45') ?></summary>
          <p class="max-w-[65ch] pb-5"><?= e($f['answer']) ?></p>
        </details>
      <?php endforeach ?>
    </div>
<?php }

function reviews(): void
{ ?>
    <section class="wrap section">
      <div class="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
        <div><h2>What travellers say</h2><p class="mt-3 text-stone">Short extracts from Tripadvisor.</p><a href="<?= e($GLOBALS['site']['tripadvisor']) ?>" target="_blank" rel="noopener" class="link mt-4 inline-block">Read the full reviews</a></div>
        <div class="grid gap-x-10 gap-y-9 sm:grid-cols-2">
          <?php foreach (data('reviews') as $r): ?><figure class="border-l-4 border-rhodo-600 pl-5"><blockquote class="font-display text-xl leading-snug font-bold">“<?= e($r['quote']) ?>”</blockquote><figcaption class="mt-3 text-stone"><strong class="text-lake-950"><?= e($r['name']) ?></strong><br><?= e($r['trip']) ?></figcaption></figure><?php endforeach ?>
        </div>
      </div>
    </section>
<?php }

function itinerary(array $days, string $step = 'Day'): void
{ ?>
    <ol>
      <?php foreach ($days as $i => $d): ?>
        <li class="relative grid gap-x-5 pb-8 pl-9 before:absolute before:top-3 before:bottom-[-0.75rem] before:left-[9px] before:w-0.5 before:bg-lake-100 last:pb-0 last:before:hidden sm:grid-cols-[4.5rem_1fr]">
          <span aria-hidden="true" class="absolute top-1.5 left-0 size-5 rounded-full border-[5px] border-rhodo-600 bg-white"></span>
          <p class="font-display font-extrabold text-rhodo-600 sm:pt-0.5"><?= e($step) ?> <?= $i + 1 ?></p>
          <div>
            <h3><?= e($d['title']) ?></h3>
            <?php if (!empty($d['text'])): ?><p class="mt-1.5 max-w-[65ch]"><?= e($d['text']) ?></p><?php endif ?>
            <?php if (!empty($d['by']) || isset($d['top']) || !empty($d['alt']) || !empty($d['stay'])): ?>
              <ul class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem] text-stone [&>li]:flex [&>li]:items-center [&>li]:gap-1.5 [&_svg]:size-4 [&_svg]:shrink-0">
                <?php if (!empty($d['by'])): ?><li><?= icon('route') ?><?= e($d['by']) ?></li><?php endif ?>
                <?php if (isset($d['top'])): ?><li><?= icon('flag') ?><?= e($d['top']['name']) ?>, <?= metres($d['top']['alt']) ?></li><?php endif ?>
                <?php if (!empty($d['alt'])): ?><li><?= icon('mountain-snow') ?><?= isset($d['top']) ? 'Night at ' : '' ?><?= metres($d['alt']) ?></li><?php endif ?>
                <?php if (!empty($d['stay'])): ?><li><?= icon('moon') ?><?= e($d['stay']) ?></li><?php endif ?>
              </ul>
            <?php endif ?>
          </div>
        </li>
      <?php endforeach ?>
    </ol>
<?php }

/** Bulleted list with check marks. */
function ticks(array $items): string
{
    return '<ul class="mt-3 grid gap-2">'.implode('', array_map(fn ($x) => '<li class="flex gap-2.5">'.icon('check', 'mt-1 size-5 shrink-0 text-rhodo-600').e($x).'</li>', $items)).'</ul>';
}

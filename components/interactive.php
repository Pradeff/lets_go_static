<?php
// Components that assets/app.js brings to life. Each one is complete HTML first, so the content is there before any script runs.

/** A row that scrolls natively by touch, trackpad and keyboard; the buttons only scroll it. $items is the <li> elements. */
function carousel(string $label, string $heading, string $items): void
{
    $button = 'grid size-12 place-items-center rounded-full border border-lake-200 bg-paper transition-colors enabled:hover:bg-lake-950 enabled:hover:text-white disabled:cursor-default disabled:opacity-35'; ?>
    <section data-carousel aria-label="<?= e($label) ?>">
      <div class="wrap mb-8 flex items-end justify-between gap-6">
        <div><?= $heading ?></div>
        <div class="flex gap-2 max-sm:hidden">
          <button type="button" data-move="-1" disabled aria-label="Show previous" class="<?= $button ?>"><?= icon('arrow-left') ?></button>
          <button type="button" data-move="1" aria-label="Show next" class="<?= $button ?>"><?= icon('arrow-right') ?></button>
        </div>
      </div>
      <ul tabindex="0" aria-label="<?= e($label) ?>" class="no-scrollbar flex snap-x gap-5 overflow-x-auto scroll-smooth scroll-px-4 px-4 pb-2 sm:scroll-px-6 sm:px-6 lg:scroll-px-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] [&>li]:shrink-0 [&>li]:snap-start"><?= $items ?></ul>
    </section>
<?php }

/** Photo grid; a click opens Fancybox, which is loaded on the first click. Without JavaScript the link opens the full photo. */
function gallery(array $keys, string $sizes = '(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw', int $eager = 0, bool $mosaic = false): void
{ ?>
    <ul data-gallery class="grid grid-cols-2 gap-1.5 sm:gap-2 <?= $mosaic ? 'auto-rows-[8rem] sm:auto-rows-[11rem] lg:grid-cols-4' : 'md:grid-cols-3 xl:grid-cols-4' ?>">
      <?php foreach ($keys as $i => $key): $p = photo($key) ?>
        <li class="<?= $mosaic && $i === 0 ? 'col-span-2 row-span-2' : '' ?>">
          <a href="<?= e($p['src']) ?>" data-caption="<?= e($p['alt']) ?>" aria-label="Open photo: <?= e($p['alt']) ?>" class="group block size-full overflow-hidden rounded-xl <?= $mosaic ? '' : 'aspect-[4/3]' ?>"><?= img($key, $sizes, 'size-full transition-transform duration-500 group-hover:scale-[1.04]', '', $i < $eager) ?></a>
        </li>
      <?php endforeach ?>
    </ul>
<?php }

/** Altitude chart. Drag or use the arrow keys to walk through the trek day by day. */
function elevation(array $points, bool $dark = false, bool $hidden = false): void
{
    static $count = 0;
    $id = 'elevation-'.++$count;
    $alts = array_column($points, 'alt');
    $max = max($alts);
    $min = min($alts);
    $peak = array_search($max, $alts, true);
    $floor = max(0, $min - ($max - $min) * 0.3);
    $last = count($points) - 1;
    $view = array_map(fn ($p, $i) => [
        'x' => round($i / $last * 100, 3), 'y' => round(96 - ($p['alt'] - $floor) / ($max - $floor) * 86, 3), 'alt' => metres($p['alt']),
        'head' => "Day {$p['day']}: {$p['title']}", 'name' => $p['name'].($i === $peak ? ', the highest altitude listed' : ''), 'text' => "Day {$p['day']}, {$p['name']}, ".metres($p['alt']),
    ], $points, array_keys($points));
    $line = implode(' ', array_map(fn ($v) => "{$v['x']},{$v['y']}", $view));
    $p = $view[$peak]; ?>
    <figure data-elevation="<?= e(json_encode($view, JSON_UNESCAPED_UNICODE)) ?>"<?= $hidden ? ' hidden' : '' ?> class="<?= $dark ? 'text-[#8ec5dc]' : 'text-lake-600' ?>">
      <div class="mb-5 flex min-h-19 flex-wrap items-end gap-x-5 gap-y-1 <?= $dark ? 'text-white' : 'text-ink' ?>">
        <p data-alt class="font-display text-4xl font-extrabold tabular-nums sm:text-5xl"><?= $p['alt'] ?></p>
        <p class="leading-snug"><strong data-head><?= e($p['head']) ?></strong><br><span data-name><?= e($p['name']) ?></span></p>
      </div>
      <div data-track class="relative h-44 touch-pan-y sm:h-60">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" class="absolute inset-0 size-full overflow-visible">
          <polygon points="0,100 <?= $line ?> 100,100" fill="currentColor" opacity="<?= $dark ? 0.2 : 0.13 ?>"></polygon>
          <polyline points="<?= $line ?>" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"></polyline>
        </svg>
        <span data-line aria-hidden="true" class="absolute inset-y-0 w-px bg-current opacity-60" style="left:<?= $p['x'] ?>%"></span>
        <span data-dot aria-hidden="true" class="absolute size-4.5 -translate-1/2 rounded-full border-[3px] <?= $dark ? 'border-lake-950 bg-sun' : 'border-paper bg-rhodo-600' ?>" style="left:<?= $p['x'] ?>%;top:<?= $p['y'] ?>%"></span>
      </div>
      <label for="<?= $id ?>" class="sr-only">Move through the days of the trek</label>
      <input id="<?= $id ?>" type="range" min="0" max="<?= $last ?>" value="<?= $peak ?>" aria-valuetext="<?= e($p['text']) ?>" class="block h-8 w-full <?= $dark ? 'accent-sun' : 'accent-rhodo-600' ?>">
      <figcaption class="flex justify-between text-[0.95rem] <?= $dark ? 'text-mist-200' : 'text-stone' ?>"><span>Day <?= $points[0]['day'] ?></span><span>Day <?= $points[$last]['day'] ?></span></figcaption>
    </figure>
<?php }

/** Home page: pick a trek on the left, its climb shows on the right. */
function trek_compare(array $treks): void
{ ?>
    <div data-tabs class="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
      <div class="min-w-0">
        <h2 class="text-white">Walk the climb before you book it</h2>
        <p class="mt-3 text-mist-200">Pick a trek and drag along the line to see how high you sleep each night.</p>
        <ul class="no-scrollbar mt-6 flex gap-2 max-lg:-mx-1 max-lg:overflow-x-auto max-lg:p-1 lg:flex-col">
          <?php foreach ($treks as $i => $t): ?><li class="shrink-0"><button type="button" data-tab="<?= $i ?>" aria-pressed="<?= $i ? 'false' : 'true' ?>" class="flex min-h-12 w-full items-center justify-between gap-4 rounded-full px-5 text-left font-semibold text-white hover:bg-white/10 focus-visible:outline-sun aria-pressed:bg-white aria-pressed:text-lake-950"><?= e($t['title']) ?><span class="text-sm font-normal opacity-80"><?= e(daysLabel($t)) ?></span></button></li><?php endforeach ?>
        </ul>
      </div>
      <?php foreach ($treks as $i => $t): ?>
        <div data-panel="<?= $i ?>" class="min-w-0"<?= $i ? ' hidden' : '' ?>><?php elevation(elevationPoints($t['itinerary']), true) ?><a href="/tours/<?= e($t['slug']) ?>/" class="btn-light mt-7">See the <?= e($t['title']) ?> itinerary<?= icon('arrow-right', 'size-4') ?></a></div>
      <?php endforeach ?>
    </div>
<?php }

/** Home page hero. Slides cross-fade every few seconds (app.js) until the visitor picks a destination; the photo, headline and link follow.
 *  Later photos wait in <template> until needed, so they don't slow the first load. */
function hero(array $slides, string $children): void
{
    $slide = $slides[0];
    $texts = array_map(fn ($s) => ['heading' => $s['heading'], 'text' => $s['text'], 'caption' => $s['caption'], 'href' => "/destinations/{$s['slug']}/", 'link' => "See {$s['trips']} {$s['title']} trips"], $slides); ?>
<section data-hero="<?= e(json_encode($texts, JSON_UNESCAPED_UNICODE)) ?>" aria-label="Welcome" class="-mt-[3.875rem] p-1.5 sm:-mt-[4.125rem] sm:p-3">
  <div class="relative isolate flex min-h-[34rem] sm:min-h-[40rem] flex-col justify-end overflow-hidden rounded-panel bg-lake-950 text-white lg:min-h-[min(52rem,calc(100svh-6rem))]">
    <?php foreach ($slides as $i => $s): $photo = '<div data-photo="'.$i.'" class="absolute inset-0 -z-10 transition-opacity duration-1000'.($i ? ' opacity-0' : '').'">'.img($s['photo'], '100vw', 'size-full', '', $i === 0).'</div>' ?>
      <?= $i ? "<template data-later=\"$i\">$photo</template>" : $photo ?>
    <?php endforeach ?>
    <div class="absolute inset-0 -z-10 bg-linear-to-t from-lake-950/95 via-lake-950/55 to-lake-950/0 lg:via-lake-950/40"></div><div class="absolute inset-0 -z-10 bg-linear-to-r from-lake-950/60 to-transparent to-60%"></div>
    <div class="wrap grid items-end gap-8 pt-28 pb-6 lg:grid-cols-[1fr_auto] lg:pb-10">
      <div data-fade class="transition-opacity duration-300">
        <h1 data-heading class="max-w-[15ch] sm:text-6xl lg:text-7xl"><?= e($slide['heading']) ?></h1>
        <p data-text class="mt-4 max-w-xl text-lg"><?= e($slide['text']) ?></p>
        <a data-link href="<?= e($texts[0]['href']) ?>" class="btn-light mt-6"><?= e($texts[0]['link']) ?></a>
      </div>
      <div>
        <p data-caption data-fade class="transition-opacity duration-300 mb-3 text-[0.95rem] lg:text-right"><?= e($slide['caption']) ?></p>
        <ul aria-label="Choose a destination" class="flex gap-2 sm:gap-3">
          <?php foreach ($slides as $i => $s): ?>
            <li class="flex-1 lg:flex-none">
              <button type="button" data-slide="<?= $i ?>" aria-pressed="<?= $i ? 'false' : 'true' ?>" class="group relative block h-24 w-full overflow-hidden rounded-2xl border-2 border-white/50 transition-colors hover:border-white focus-visible:outline-sun aria-pressed:border-sun lg:h-32 lg:w-28">
                <?= img($s['photo'], '160px', 'absolute inset-0 size-full', '') ?><span class="absolute inset-0 bg-linear-to-t from-lake-950/85 to-transparent"></span><span class="absolute inset-x-0 bottom-2 text-sm font-bold sm:text-base"><?= e($s['title']) ?></span>
              </button>
            </li>
          <?php endforeach ?>
        </ul>
      </div>
    </div>
    <div class="wrap pb-6 lg:pb-8"><?= $children ?></div>
  </div>
</section>
<?php }

/** A plain GET form to /tours/, so it works without JavaScript. */
function trip_finder(): string
{
    global $destinations;
    $select = 'w-full cursor-pointer rounded-lg bg-transparent py-1 text-base font-semibold';
    ob_start(); ?>
    <form action="/tours/" class="text-ink">
      <fieldset class="no-scrollbar flex gap-1 overflow-x-auto pl-1 md:pl-8">
        <legend class="sr-only">Type of trip</legend>
        <?php foreach (['' => 'All trips', 'trekking' => 'Treks', 'tours' => 'Tours by road', 'culture-tours' => 'Culture tours'] as $value => $label): ?>
          <label class="flex min-h-11 shrink-0 cursor-pointer items-center rounded-t-2xl bg-lake-950/70 px-4 font-semibold text-white has-checked:bg-paper has-checked:text-ink has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-sun sm:px-5">
            <input type="radio" name="type" value="<?= $value ?>"<?= $value === '' ? ' checked' : '' ?> class="sr-only"><?= $label ?>
          </label>
        <?php endforeach ?>
      </fieldset>
      <div class="grid gap-2 rounded-card bg-paper p-3 shadow-[0_24px_50px_-24px_rgb(10_35_49/0.5)] md:grid-cols-[1fr_1fr_auto] md:items-center md:rounded-full md:p-2.5 md:pl-8">
        <label class="rounded-xl px-3 py-1 md:border-r md:border-lake-100 md:px-0 md:pr-6"><span class="block text-sm text-stone">Where do you want to go?</span>
          <select name="destination" class="<?= $select ?>"><option value="">Anywhere</option><?php foreach ($destinations as $d): ?><option value="<?= e($d['slug']) ?>"><?= e($d['title']) ?></option><?php endforeach ?></select></label>
        <label class="rounded-xl px-3 py-1 md:px-6"><span class="block text-sm text-stone">How long do you have?</span>
          <select name="length" class="<?= $select ?>"><option value="">Any length</option><?php foreach (LENGTHS as $v => $l): ?><option value="<?= $v ?>"><?= $l['label'] ?></option><?php endforeach ?></select></label>
        <button type="submit" class="btn-primary min-h-14 md:px-8"><?= icon('search', 'size-5') ?>Find trips</button>
      </div>
    </form>
<?php return ob_get_clean();
}

/** All trips with filters. Filtering happens here on the server from the address (?destination=sikkim&type=trekking);
 *  app.js fetches the new list in place, so the page does not jump. */
function tour_explorer(array $query): void
{
    global $tours, $destinations, $tourTypes;
    $groups = [
        'destination' => ['label' => 'Destination', 'options' => array_column($destinations, 'title', 'slug')],
        'type' => ['label' => 'Type of trip', 'options' => array_column($tourTypes, 'name', 'slug')],
        'length' => ['label' => 'Length', 'options' => array_map(fn ($l) => $l['label'], LENGTHS)],
    ];
    $filters = [];
    foreach ($groups as $name => $g) {
        $value = $query[$name] ?? '';
        $filters[$name] = is_string($value) && isset($g['options'][$value]) ? $value : '';
    }
    $sort = ($query['sort'] ?? '') === 'long' ? 'long' : 'short';
    $link = function (array $next) use ($sort) {
        $q = http_build_query(array_filter($next + ($sort === 'long' ? ['sort' => 'long'] : [])));
        return '/tours/'.($q ? "?$q" : '');
    };
    $found = array_values(array_filter($tours, fn ($t) => (!$filters['destination'] || in_array($filters['destination'], $t['dest'], true))
        && (!$filters['type'] || in_array($filters['type'], $t['types'], true))
        && (!$filters['length'] || ($t['days'] >= LENGTHS[$filters['length']]['min'] && $t['days'] <= LENGTHS[$filters['length']]['max']))));
    usort($found, fn ($a, $b) => $sort === 'short' ? $a['days'] <=> $b['days'] : $b['days'] <=> $a['days']);
    $count = count($found); ?>
    <div data-explorer class="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
      <div data-swap="filters" class="grid min-w-0 content-start gap-4 lg:sticky lg:gap-6 lg:top-20 lg:self-start">
        <?php foreach ($groups as $name => $g): ?>
          <fieldset class="min-w-0">
            <legend class="mb-2 font-bold"><?= $g['label'] ?></legend>
            <div class="no-scrollbar flex gap-2 max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 max-lg:py-1 lg:flex-wrap">
              <?php foreach ($g['options'] as $value => $label): $on = $filters[$name] === $value ?>
                <a href="<?= e($link([$name => $on ? '' : $value] + $filters)) ?>" data-key="<?= $name.'-'.$value ?>" rel="nofollow"<?= $on ? ' aria-current="true"' : '' ?> class="inline-flex min-h-11 shrink-0 items-center rounded-full border border-lake-200 px-4 font-medium transition-colors hover:border-lake-600 aria-[current]:border-lake-950 aria-[current]:bg-lake-950 aria-[current]:text-white"><?= e($label) ?></a>
              <?php endforeach ?>
            </div>
          </fieldset>
        <?php endforeach ?>
      </div>
      <div>
        <form action="/tours/" class="mb-7 flex flex-wrap items-center justify-between gap-4">
          <span data-swap="hidden" hidden><?php foreach (array_filter($filters) as $name => $value): ?><input type="hidden" name="<?= $name ?>" value="<?= e($value) ?>"><?php endforeach ?></span>
          <div class="flex items-baseline gap-4"><h2 class="text-2xl sm:text-2xl"><span data-swap="status" role="status"><?= $count ?> <?= plural($count, 'trip', 'trips') ?></span></h2><span data-swap="clear"><?php if (array_filter($filters)): ?><a href="<?= e($link([])) ?>" data-key="clear" rel="nofollow" class="link">Clear filters</a><?php endif ?></span></div>
          <label class="flex items-center gap-3"><span>Sort by</span><select name="sort" data-autosubmit class="field w-auto"><option value="short">Shortest first</option><option value="long"<?= $sort === 'long' ? ' selected' : '' ?>>Longest first</option></select></label>
          <noscript><button type="submit" class="btn-outline">Sort</button></noscript>
        </form>
        <div data-swap="results"><?php if ($count): tour_grid($found, true); else: ?><p class="rounded-card bg-lake-50 p-8">No trips match these filters. Clear one of them, or <a href="/contact/" class="link">ask us to plan a trip</a>.</p><?php endif ?></div>
      </div>
    </div>
<?php }

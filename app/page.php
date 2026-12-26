<?php
$metadata = pageMeta(['title' => 'Sikkim, Darjeeling, Nepal and Bhutan Tours and Treks', 'description' => 'Lord Tours and Travels is a government-registered company in Gangtok running treks, tours and bird watching in Sikkim, Darjeeling, Nepal and Bhutan.', 'path' => '/']);

$heroCopy = [
    'sikkim' => ['photo' => 'kanchenjunga', 'heading' => 'Sikkim with people who live here', 'text' => 'Treks and tours across the Eastern Himalaya, planned and guided from Gangtok.', 'caption' => 'Mt. Kanchenjunga, 8,586 m'],
    'darjeeling' => ['photo' => 'toy-train', 'heading' => 'Darjeeling by steam train', 'text' => 'Tea gardens, sunrise at Tiger Hill and the ridge walk to Sandakphu.', 'caption' => 'Darjeeling Himalayan Railway at Batasia Loop'],
    'nepal' => ['photo' => 'sanctuary', 'heading' => 'Nepal on foot, to Everest Base Camp', 'text' => 'Everest, Annapurna, Langtang and Upper Mustang, starting from Kathmandu.', 'caption' => 'Machhapuchhre from the Annapurna Sanctuary trail'],
    'bhutan' => ['photo' => 'bhutan', 'heading' => 'Bhutan, dzong by dzong', 'text' => 'Paro, Thimphu, Punakha and the valley where black-necked cranes spend the winter.', 'caption' => 'Punakha Dzong'],
];
$slides = array_map(fn ($d) => ['slug' => $d['slug'], 'title' => $d['title'], 'trips' => count(toursWhere(fn ($t) => in_array($d['slug'], $t['dest'], true)))] + $heroCopy[$d['slug']], $destinations);
$treks = array_map(fn ($slug) => find($tours, $slug), ['goecha-la-trek', 'mount-everest-trek', 'annapurna-round-trek', 'upper-mustang-trek', 'sandakphu-phalut-trek']);
$styles = [
    ...array_map(fn ($t) => ['title' => $t['name'], 'text' => $t['intro'], 'image' => $t['image'], 'href' => "/tours/type/{$t['slug']}/", 'count' => count(toursWhere(fn ($x) => in_array($t['slug'], $x['types'], true))).' trips'], array_slice($tourTypes, 0, 3)),
    ['title' => 'Activities', 'text' => 'Rafting, paragliding, biking, birding and a peak expedition.', 'image' => 'rafting', 'href' => '/activities/', 'count' => count($adventures).' activities'],
];
$featured = [...array_filter($tours, fn ($t) => !empty($t['featured'])), ...array_filter($tours, fn ($t) => in_array($t['slug'], ['goecha-la-trek', 'mount-everest-trek', 'gangtok-silkroute'], true))];
$dayTrips = [
    ['href' => '/private-day-tour/', 'title' => 'Tsomgo Lake and Nathula', 'text' => 'A private day tour that leaves every morning between 7:30 and 8 am. Baba Mandir and Nathula are open to Indian nationals only.', 'image' => 'gallery-8', 'note' => 'Price on request'],
    ['href' => '/tours/day-trek-in-gangtok/', 'title' => 'Tinjurey forest trek', 'text' => 'Walk to a watchtower at 2,433 m in the Fambong Lho sanctuary, with a Nepali lunch.', 'image' => 'tinjurey', 'note' => 'From ₹3,000 per person'],
];

hero($slides, trip_finder());

ob_start();
foreach ($featured as $t) {
    echo '<li class="flex w-[82vw] max-w-88">';
    tour_card($t);
    echo '</li>';
}
$featuredCards = ob_get_clean();
?>
<div class="section"><?php carousel('Featured trips', '<h2>Featured trips</h2><p class="mt-2"><a href="/tours/" class="link">See all '.count($tours).' trips</a></p>', $featuredCards) ?></div>

<section class="wrap pb-14 lg:pb-20">
  <?php section_head('How do you like to travel?') ?>
  <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:grid-rows-[15rem_15rem]">
    <?php foreach ($styles as $i => $s): ?>
      <li class="<?= $i === 0 ? 'lg:row-span-2' : ($i === 3 ? 'lg:col-span-2' : '') ?>">
        <a href="<?= e($s['href']) ?>" class="group relative isolate flex h-60 flex-col justify-end overflow-hidden rounded-card p-6 text-white lg:h-full">
          <?= img($s['image'], '(min-width: 1024px) 600px, (min-width: 640px) 50vw, 100vw', 'absolute inset-0 -z-10 size-full transition-transform duration-500 group-hover:scale-[1.04]', '') ?>
          <span class="absolute inset-0 -z-10 bg-linear-to-t from-lake-950/90 via-lake-950/30 to-transparent"></span>
          <span class="font-display text-2xl font-extrabold"><?= e($s['title']) ?></span><span class="mt-1"><?= e($s['text']) ?></span><span class="mt-1 font-semibold text-sun"><?= e($s['count']) ?></span>
        </a>
      </li>
    <?php endforeach ?>
  </ul>
</section>

<section class="px-2 sm:px-4"><div class="rounded-panel bg-lake-950 py-14 lg:py-20"><div class="wrap"><?php trek_compare($treks) ?></div></div></section>

<section class="wrap section">
  <?php section_head('Only have a day in Gangtok?') ?>
  <div class="grid gap-4 lg:grid-cols-2">
    <?php foreach ($dayTrips as $d): ?>
      <a href="<?= $d['href'] ?>" class="group grid overflow-hidden rounded-card bg-lake-50 sm:grid-cols-2">
        <?= img($d['image'], '(min-width: 1024px) 320px, 100vw', 'h-52 w-full sm:h-full sm:min-h-72', '') ?>
        <span class="flex flex-col p-6"><span class="font-display text-2xl leading-tight font-extrabold group-hover:text-rhodo-600"><?= e($d['title']) ?></span><span class="mt-2"><?= e($d['text']) ?></span><span class="mt-auto flex items-center justify-between pt-5 font-bold"><?= e($d['note']) ?><?= icon('arrow-right') ?></span></span>
      </a>
    <?php endforeach ?>
  </div>
</section>

<section class="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
  <div class="relative pr-10 pb-12"><?= img('gallery-3', '(min-width: 1024px) 560px, 90vw', 'aspect-[4/3] w-full rounded-panel') ?><?= img('gallery-2', '240px', 'absolute right-0 bottom-0 aspect-square w-2/5 rounded-card border-8 border-white') ?></div>
  <div>
    <h2>A Gangtok company, run by local people</h2>
    <p class="mt-4">Our trained, experienced guides speak good English and lead treks, tours and bird watching trips in India, Nepal and Bhutan, with care for the places we visit.</p>
    <p class="mt-4">We are registered with the Government of Sikkim’s tourism department, No. <?= e($site['registration']) ?>, and are a member of the Travel Agents Association of Sikkim (TAAS).</p>
    <div class="mt-6 flex flex-wrap items-center gap-4"><a href="/about-us/" class="btn-primary">About us</a><?= img('badge-tourism', '64px', 'size-16 bg-transparent object-contain') ?><?= img('badge-taas', '64px', 'size-16 bg-transparent object-contain') ?></div>
  </div>
</section>

<?php reviews() ?>

<section class="wrap pb-14 lg:pb-20">
  <?php section_head('From our treks and tours', href: '/gallery/', linkText: 'Open the gallery') ?>
  <?php gallery(['gallery-7', 'gallery-20', 'gallery-12', 'gallery-13', 'gallery-14'], '(min-width: 1024px) 600px, 50vw', mosaic: true) ?>
</section>

<section class="bg-lake-50"><div class="wrap section grid gap-8 lg:grid-cols-[20rem_1fr] lg:gap-16"><div><h2>Before you book</h2><a href="/faq/" class="link mt-4 inline-block">All questions and answers</a></div><?php faqs(5) ?></div></section>

<section class="wrap section pb-10">
  <h2 class="mb-6 text-2xl sm:text-2xl">Find a trip by name</h2>
  <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
    <?php foreach ($destinations as $d): ?><div><h3><a href="/destinations/<?= e($d['slug']) ?>/" class="hover:text-rhodo-600"><?= e($d['title']) ?></a></h3><ul class="mt-2"><?php foreach ($tours as $t): if ($t['dest'][0] !== $d['slug']) continue ?><li><a href="/tours/<?= e($t['slug']) ?>/" class="inline-block py-1 text-stone hover:text-lake-950 hover:underline"><?= e($t['title']) ?></a></li><?php endforeach ?></ul></div><?php endforeach ?>
  </div>
  <p class="mt-8 text-stone">Activities: <?= implode(', ', array_map(fn ($a) => '<a href="'.adventurePath($a['slug']).'" class="underline underline-offset-4 hover:text-lake-950">'.e($a['title']).'</a>', $adventures)) ?></p>
</section>

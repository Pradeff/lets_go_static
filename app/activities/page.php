<?php
$metadata = pageMeta(['title' => 'Adventure Activities in Sikkim and Darjeeling', 'description' => 'River rafting on the Teesta, paragliding, bird watching, mountain biking and a 6,010 m peak expedition.', 'path' => '/activities/', 'image' => 'rafting']);

page_hero('Activities', [['label' => 'Activities']], '/activities/', 'Add a day on the river, in the air or on a bike to your trip, or join a full expedition.');
?>
<section class="wrap section">
  <h2 class="mb-8">Choose an activity</h2>
  <ul class="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-6">
    <?php foreach ($adventures as $i => $a): ?><li class="group relative <?= $i < 2 ? 'lg:col-span-3' : 'lg:col-span-2' ?>"><div class="aspect-[16/9] overflow-hidden rounded-card"><?= img($a['image'], '(min-width: 640px) 50vw, 100vw', 'size-full transition-transform duration-500 group-hover:scale-[1.04]', '') ?></div><h3 class="mt-4"><a href="<?= adventurePath($a['slug']) ?>" class="after:absolute after:inset-0 group-hover:text-rhodo-600"><?= e($a['title']) ?></a></h3><p class="mt-1"><?= e($a['summary']) ?></p></li><?php endforeach ?>
  </ul>
  <p class="mt-12 rounded-card bg-lake-50 p-6">We also arrange yak riding, rock climbing, bike tours and jeep safaris. <a href="/contact/" class="link">Ask us</a> what is possible on your dates.</p>
</section>

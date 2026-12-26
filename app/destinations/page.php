<?php
$metadata = pageMeta(['title' => 'Destinations: Sikkim, Darjeeling, Nepal, Bhutan', 'description' => 'Choose where to go: Sikkim, Darjeeling, Nepal or Bhutan. See the places, activities and tours in each.', 'path' => '/destinations/', 'image' => 'sikkim']);

page_hero('Destinations', [['label' => 'Destinations']], '/destinations/', 'Four regions of the Himalaya, all within reach of Gangtok.');
?>
<div class="wrap section grid gap-14">
  <?php foreach ($destinations as $i => $d): ?>
    <article class="grid items-center gap-7 lg:grid-cols-2 lg:gap-14">
      <?= img($d['image'], '(min-width: 1024px) 600px, 100vw', 'aspect-[16/10] w-full rounded-panel'.($i % 2 ? ' lg:order-last' : '')) ?>
      <div><h2><?= e($d['title']) ?></h2><p class="mt-3 text-lg font-semibold"><?= e($d['summary']) ?></p><p class="mt-3"><?= e($d['text'][1]) ?></p><a href="/destinations/<?= e($d['slug']) ?>/" class="btn-primary mt-6">See <?= count(toursWhere(fn ($t) => in_array($d['slug'], $t['dest'], true))) ?> <?= e($d['title']) ?> trips</a></div>
    </article>
  <?php endforeach ?>
</div>

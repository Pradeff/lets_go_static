<?php
$t = find($tourTypes, $params['slug']) ?? notFound();
$metadata = pageMeta(['title' => $t['heading'], 'description' => "{$t['intro']} See every trip with its itinerary and length.", 'path' => "/tours/type/{$t['slug']}/", 'image' => $t['image']]);
$found = toursWhere(fn ($x) => in_array($t['slug'], $x['types'], true));

page_hero($t['heading'], [['label' => 'Trips', 'href' => '/tours/'], ['label' => $t['name']]], "/tours/type/{$t['slug']}/", $t['intro'], $t['image']);
?>
<section class="wrap section"><h2 class="mb-8"><?= count($found) ?> <?= plural(count($found), 'trip', 'trips') ?></h2><?php tour_grid($found, true) ?><p class="mt-12"><a href="/tours/" class="link">See all <?= count($tours) ?> trips</a></p></section>

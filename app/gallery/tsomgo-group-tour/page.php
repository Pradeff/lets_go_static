<?php
$metadata = pageMeta(['title' => 'Tsomgo Group Tour Photos', 'description' => 'Photographs from a group tour with Lord Tours and Travels to Tsomgo Lake in East Sikkim.', 'path' => '/gallery/tsomgo-group-tour/', 'image' => 'tsomgo-group-1']);

page_hero('Tsomgo group tour', [['label' => 'Gallery', 'href' => '/gallery/'], ['label' => 'Tsomgo group tour']], '/gallery/tsomgo-group-tour/');
?>
<div class="wrap section"><?php gallery(array_map(fn ($i) => "tsomgo-group-$i", range(1, 14)), eager: 4) ?><p class="mt-10"><a href="/private-day-tour/" class="link">See the day trip to Tsomgo Lake</a></p></div>

<?php
$metadata = pageMeta(['title' => 'Photo Gallery', 'description' => 'Photographs from our treks and tours in Sikkim, Darjeeling and Nepal.', 'path' => '/gallery/', 'image' => 'gallery-7']);

page_hero('Photo gallery', [['label' => 'Gallery']], '/gallery/');
?>
<div class="wrap section"><?php gallery(array_map(fn ($i) => "gallery-$i", range(20, 1)), eager: 4) ?><p class="mt-10"><a href="/gallery/tsomgo-group-tour/" class="link">See photos from the Tsomgo group tour</a></p></div>

<?php
$metadata = pageMeta(['title' => 'All Tours and Treks', 'description' => 'All our tours and treks in Sikkim, Darjeeling, Nepal and Bhutan, from 1 to 17 days. Filter by destination, type and length.', 'path' => '/tours/', 'image' => 'sanctuary']);

page_hero('All tours and treks', [['label' => 'Trips']], '/tours/', 'Filter by where you want to go, what you want to do and how long you have.');
?>
<div class="wrap section"><?php tour_explorer($_GET) ?></div>

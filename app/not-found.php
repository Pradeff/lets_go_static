<?php
$metadata = ['title' => 'Page not found'];

page_hero('This page does not exist', [['label' => 'Page not found']], '/', 'The address may be mistyped, or the page may have been removed.', children: '<div class="mt-7 flex flex-wrap gap-3"><a href="/tours/" class="btn-primary">See all trips</a><a href="/" class="btn-outline">Go to the home page</a></div>');

<?php
$metadata = pageMeta(['title' => 'One-Day Private Tour: Tsomgo Lake and Nathula', 'description' => 'A private day trip from Gangtok to Ganesh Tok, Tsomgo Lake, Baba Mandir and Nathula Pass. Leaves daily between 7:30 and 8 am.', 'path' => '/private-day-tour/', 'image' => 'gallery-8']);

page_hero('One-day private tour from Gangtok', [['label' => 'Trips', 'href' => '/tours/'], ['label' => 'One-day private tour']], '/private-day-tour/', 'Ganesh Tok, Tsomgo Lake, Baba Mandir and Nathula Pass. Leaves daily between 7:30 and 8 am and returns in the evening.', 'gallery-8');
?>
<div class="wrap grid gap-x-8 gap-y-12 pt-14 md:grid-cols-2 lg:pt-20">
  <?php foreach (data('private-day') as $s): ?><article><?= img($s['photo'], '(min-width: 768px) 600px, 100vw', 'aspect-[3/2] w-full rounded-card') ?><h2 class="mt-5 text-2xl sm:text-2xl"><?= e($s['title']) ?></h2><p class="mt-1 font-semibold text-rhodo-600"><?= e($s['note']) ?></p><p class="mt-2"><?= e($s['text']) ?></p></article><?php endforeach ?>
</div>
<?php enquiry_section('One-day private tour') ?>

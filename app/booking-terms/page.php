<?php
$metadata = pageMeta(['title' => 'Booking Terms and Conditions', 'description' => 'Booking, payment, cancellation, insurance and liability terms for tours with Lord Tours and Travels.', 'path' => '/booking-terms/']);

page_hero('Booking terms and conditions', [['label' => 'Booking terms and conditions']], '/booking-terms/');
?>
<ol class="wrap section max-w-4xl space-y-9">
  <?php foreach (data('terms') as $i => $t): ?><li><h2 class="mb-2 text-2xl sm:text-2xl"><?= $i + 1 ?>. <?= e($t['title']) ?></h2><?php foreach ($t['text'] as $p): ?><p class="mt-3"><?= e($p) ?></p><?php endforeach ?></li><?php endforeach ?>
</ol>

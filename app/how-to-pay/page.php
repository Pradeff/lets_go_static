<?php
$metadata = pageMeta(['title' => 'How to Pay', 'description' => 'Pay Lord Tours and Travels by bank transfer or PayPal. Account details and charges.', 'path' => '/how-to-pay/']);
$phone = $site['phones'][0];

page_hero('How to pay', [['label' => 'How to pay']], '/how-to-pay/', 'Pay by bank transfer or PayPal.');
?>
<div class="wrap section max-w-4xl space-y-12">
  <section><h2 class="mb-5">Bank transfer</h2><dl class="divide-y divide-lake-100 rounded-card border border-lake-100 px-5"><?php foreach ($site['bank'] as $b): ?><div class="grid gap-x-6 py-3.5 sm:grid-cols-[12rem_1fr]"><dt class="text-stone"><?= e($b['label']) ?></dt><dd class="font-semibold break-words"><?= e($b['value']) ?></dd></div><?php endforeach ?></dl><p class="mt-4">Bank service charges are paid by the traveller at the time of deposit.</p></section>
  <section><h2 class="mb-3">PayPal</h2><p>Send your payment to <strong><?= e($site['emailAlt']) ?></strong> and state what it is for. If you pay your balance by PayPal, a 5% handling charge is added to the outstanding amount.</p></section>
  <section><h2 class="mb-3">Before you pay</h2><p>Wait for our confirmation email or invoice. If payment details ever reach you that differ from this page, call us on <a href="<?= e(tel($phone)) ?>" class="link"><?= e($phone['show']) ?></a> first. See the <a href="/booking-terms/" class="link">booking terms</a> for the advance and balance.</p></section>
</div>

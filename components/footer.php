<?php

function contact_list(): void
{
    global $site;
    $row = 'flex gap-3 [&>svg]:mt-1 [&>svg]:size-5 [&>svg]:shrink-0 [&_a]:font-semibold [&_a]:underline-offset-4 hover:[&_a]:underline'; ?>
    <ul class="grid gap-3">
      <li class="<?= $row ?>"><?= icon('map-pin') ?><a href="https://www.google.com/maps/search/?api=1&amp;query=<?= e(rawurlencode("{$site['company']}, {$site['address']}")) ?>" target="_blank" rel="noopener"><?= e($site['address']) ?></a></li>
      <?php foreach ($site['phones'] as $p): ?><li class="<?= $row ?>"><?= icon('phone') ?><span><a href="<?= e(tel($p)) ?>"><?= e($p['show']) ?></a> <?= e($p['label']) ?></span></li><?php endforeach ?>
      <li class="<?= $row ?>"><?= brand('whatsapp') ?><span><a href="<?= e(whatsappLink()) ?>" target="_blank" rel="noopener"><?= e($site['whatsapp']['show']) ?></a> WhatsApp</span></li>
      <li class="<?= $row ?>"><?= icon('mail') ?><span><a href="<?= e(mailto($site['email'])) ?>"><?= e($site['email']) ?></a><br><a href="<?= e(mailto($site['emailAlt'])) ?>"><?= e($site['emailAlt']) ?></a></span></li>
    </ul>
<?php }

function footer(): void
{
    global $site, $destinations;
    $links = [
        ['title' => 'Trips', 'items' => [...array_map(fn ($d) => ['label' => $d['title'], 'href' => "/destinations/{$d['slug']}/"], $destinations), ['label' => 'All trips', 'href' => '/tours/'], ['label' => 'One-day private tour', 'href' => '/private-day-tour/']]],
        ['title' => 'Information', 'items' => [['label' => 'About us', 'href' => '/about-us/'], ['label' => 'Activities', 'href' => '/activities/'], ['label' => 'Photo gallery', 'href' => '/gallery/'], ['label' => 'Questions and answers', 'href' => '/faq/'], ['label' => 'How to pay', 'href' => '/how-to-pay/'], ['label' => 'Booking terms', 'href' => '/booking-terms/'], ['label' => 'Privacy', 'href' => '/privacy-policy/']]],
    ]; ?>
<footer class="p-1.5 sm:p-3">
  <div class="overflow-hidden rounded-panel bg-lake-950 text-mist-100">
    <div class="relative isolate">
      <?= img('dzongri-view', '100vw', 'absolute inset-0 -z-10 size-full', '') ?>
      <div class="absolute inset-0 -z-10 bg-linear-to-b from-lake-950/55 to-lake-950"></div>
      <div class="wrap flex flex-wrap items-end justify-between gap-8 pt-14 pb-10 lg:pt-20">
        <div><h2 class="max-w-[16ch] text-white">Tell us your dates and we will plan the trip</h2><p class="mt-3">Send your group size too, and we will reply with a price.</p></div>
        <div class="flex flex-wrap gap-3"><a href="/contact/" class="btn-light">Send an enquiry</a><a href="<?= e(whatsappLink()) ?>" target="_blank" rel="noopener" class="btn border border-white/60 text-white hover:bg-white/15"><?= brand('whatsapp') ?>WhatsApp us</a></div>
      </div>
    </div>
    <div class="wrap grid gap-8 border-t border-white/15 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
      <div class="sm:max-lg:col-span-2">
        <div class="flex items-center gap-3"><?= img('logo', '64px', 'size-16 rounded-full bg-transparent', '') ?><p class="font-display text-xl font-extrabold text-white"><?= e($site['company']) ?></p></div>
        <p class="mt-4 max-w-sm">A locally owned travel company in Gangtok, registered with Sikkim Tourism (No. <?= e($site['registration']) ?>) and a member of the Travel Agents Association of Sikkim.</p>
        <ul class="mt-5 flex gap-2">
          <?php foreach (['facebook' => 'Facebook', 'instagram' => 'Instagram'] as $n => $label): ?><li><a href="<?= e($site[$n]) ?>" target="_blank" rel="noopener" aria-label="<?= $label ?>" class="grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><?= brand($n) ?></a></li><?php endforeach ?>
        </ul>
      </div>
      <?php foreach ($links as $g): ?><div><h3 class="text-white"><?= $g['title'] ?></h3><ul class="mt-3"><?php foreach ($g['items'] as $l): ?><li><a href="<?= e($l['href']) ?>" class="inline-block py-1.5 hover:text-white hover:underline"><?= e($l['label']) ?></a></li><?php endforeach ?></ul></div><?php endforeach ?>
      <div class="sm:max-lg:col-span-2"><h3 class="mb-3 text-white">Contact</h3><?php contact_list() ?></div>
    </div>
    <p class="wrap border-t border-white/15 py-6 pr-24 text-sm">© <?= date('Y') ?> <?= e($site['name']) ?>. Website by <a href="https://sitsolution.co.in/" target="_blank" rel="noopener" class="underline">SIT Solution</a>.</p>
  </div>
</footer>
<?php }

<?php
$metadata = pageMeta(['title' => 'About Lord Tours and Travels, Gangtok', 'description' => 'A locally owned travel company in Gangtok, registered with Sikkim Tourism and a member of TAAS, with experienced local guides.', 'path' => '/about-us/', 'image' => 'about']);
$services = ['Treks in Sikkim, Darjeeling and Nepal', 'Leisure, inbound and escorted group tours', 'Customised holidays', 'Corporate travel', 'Bike tours and jeep safaris', 'River rafting, paragliding and mountain biking', 'Yak riding and rock climbing', 'Bird watching'];

page_hero('About Lord Tours and Travels', [['label' => 'About us']], '/about-us/', 'A passionate team from Gangtok with one aim: to give you the best of the Himalaya, and an adventure.', 'gallery-3');
?>
<div class="wrap section grid gap-12 lg:grid-cols-2 lg:gap-16">
  <div>
    <h2>Treks and tours from Gangtok</h2>
    <p class="mt-4">Lord Tours and Travels, also known as Let’s Go Himalaya, is a travel company approved by Sikkim Tourism. We are locally owned, and our guides are trained, experienced and speak good English.</p>
    <p class="mt-4">On our treks you travel with guides, cooks and camp helpers who know the routes. We want to give each traveller personal service, and nothing pleases us more than hearing that a trip went better than you expected.</p>
    <h2 class="mt-12">What we arrange</h2>
    <?= str_replace('mt-3 grid', 'mt-4 grid', ticks($services)) ?>
  </div>
  <div class="grid content-start gap-4">
    <?= img('tshoka-camp', '(min-width: 1024px) 600px, 100vw', 'aspect-[16/10] w-full rounded-panel') ?>
    <div class="grid grid-cols-2 gap-4"><?= img('gallery-2', '300px', 'aspect-square w-full rounded-card') ?><?= img('mainam-4', '300px', 'aspect-square w-full rounded-card') ?></div>
    <div class="rounded-card bg-lake-50 p-6"><h3>Registration and membership</h3><p class="mt-2">Registered and recognised by the Government of Sikkim’s tourism department, No. <?= e($site['registration']) ?>. Member of the Travel Agents Association of Sikkim (TAAS).</p><div class="mt-4 flex gap-4"><?= img('badge-tourism', '64px', 'size-16 bg-transparent object-contain') ?><?= img('badge-taas', '64px', 'size-16 bg-transparent object-contain') ?></div></div>
  </div>
</div>
<div class="border-t border-lake-100"><?php reviews() ?></div>

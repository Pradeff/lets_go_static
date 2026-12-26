<?php
$metadata = pageMeta(['title' => 'Contact and Trip Enquiry', 'description' => 'Send your dates and group size, message us on WhatsApp or call our office below Titanic Park in Gangtok.', 'path' => '/contact/']);

page_hero('Plan your trip', [['label' => 'Contact']], '/contact/', 'Send your dates and group size, and we will reply as soon as we can.');
?>
<div class="wrap section grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
  <div><h2 class="mb-7">Send an enquiry</h2><?php enquiry_form() ?></div>
  <div class="self-start rounded-panel bg-lake-950 p-7 text-lake-100"><h2 class="mb-5 text-2xl text-white sm:text-2xl">Our office</h2><?php contact_list() ?><p class="mt-6 border-t border-white/15 pt-5">Ready to pay? See <a href="/how-to-pay/" class="font-semibold text-white underline underline-offset-4">how to pay</a>.</p></div>
</div>

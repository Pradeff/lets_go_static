<?php
$metadata = pageMeta(['title' => 'Frequently Asked Questions', 'description' => 'Answers about booking, advance payment, cancellation, permits, insurance and fitness.', 'path' => '/faq/']);

echo jsonLd(['@type' => 'FAQPage', 'mainEntity' => array_map(fn ($f) => ['@type' => 'Question', 'name' => $f['question'], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['answer']]], data('faqs'))]);
page_hero('Questions and answers', [['label' => 'Questions and answers']], '/faq/');
?>
<div class="wrap section max-w-4xl"><?php faqs() ?><p class="mt-8">The full rules are in our <a href="/booking-terms/" class="link">booking terms</a>.</p></div>

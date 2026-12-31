<?php
// The enquiry form. It posts to api/enquiry.php; assets/app.js sends it in the background and shows errors next to each field.

function enquiry_form(?string $trip = null, bool $compact = false): void
{
    global $site, $tours, $adventures;
    $whatsapp = e(whatsappLink($trip));
    $field = function (string $name, string $label, array $attrs) { ?>
      <div>
        <label for="f-<?= $name ?>" class="mb-1.5 block font-semibold"><?= $label ?><?= empty($attrs['required']) ? '<span class="font-normal text-stone"> (optional)</span>' : '' ?></label>
        <input id="f-<?= $name ?>" name="<?= $name ?>"<?= attrs($attrs) ?> class="field aria-invalid:border-rhodo-600">
      </div>
    <?php }; ?>
    <div data-enquiry>
    <form action="/api/enquiry.php" method="post" class="grid gap-4 <?= $compact ? '' : 'sm:grid-cols-2' ?>">
      <p data-summary tabindex="-1" role="alert" hidden class="col-span-full rounded-xl bg-rhodo-50 p-4 text-accent"></p>
      <div aria-hidden="true" class="absolute -left-[999rem]"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <?php if ($trip): ?><input type="hidden" name="trip" value="<?= e($trip) ?>">
      <?php else: ?>
        <div class="col-span-full"><label for="f-trip" class="mb-1.5 block font-semibold">Trip<span class="font-normal text-stone"> (optional)</span></label><select id="f-trip" name="trip" class="field"><option value="">Not decided yet</option>
          <?php foreach ([...array_column($tours, 'title'), 'One-day private tour', ...array_column($adventures, 'title')] as $t): ?><option><?= e($t) ?></option><?php endforeach ?>
        </select></div>
      <?php endif ?>
      <?php $field('name', 'Your name', ['required' => true, 'autocomplete' => 'name', 'minlength' => 2, 'maxlength' => 80]) ?>
      <?php $field('email', 'Email', ['type' => 'email', 'required' => true, 'autocomplete' => 'email']) ?>
      <?php /* Phone, group size and dates share one row once the form is wide enough (container query: the form also sits in narrow columns) */ ?>
      <div class="@container col-span-full"><div class="grid gap-4 @xl:grid-cols-3">
      <?php $field('phone', 'Phone', ['type' => 'tel', 'required' => true, 'autocomplete' => 'tel', 'maxlength' => 20]) ?>
      <div>
        <label for="f-people" class="mb-1.5 block font-semibold">Number of people<span class="font-normal text-stone"> (optional)</span></label>
        <div data-stepper class="flex gap-2">
          <button type="button" data-step-by="-1" aria-label="One person fewer" aria-controls="f-people" class="grid size-11 shrink-0 place-items-center rounded-xl border border-[#8397a1] bg-paper hover:bg-lake-50"><?= icon('minus', 'size-5') ?></button>
          <input id="f-people" name="people" type="number" min="1" max="100" inputmode="numeric" class="field text-center [appearance:textfield] aria-invalid:border-rhodo-600 [&::-webkit-inner-spin-button]:appearance-none">
          <button type="button" data-step-by="1" aria-label="One more person" aria-controls="f-people" class="grid size-11 shrink-0 place-items-center rounded-xl border border-[#8397a1] bg-paper hover:bg-lake-50"><?= icon('plus', 'size-5') ?></button>
        </div>
      </div>
      <?php date_range_field() ?>
      </div></div>
      <div class="col-span-full"><label for="f-message" class="mb-1.5 block font-semibold">Your requirements<span class="font-normal text-stone"> (optional)</span></label><textarea id="f-message" name="message" rows="<?= $compact ? 3 : 4 ?>" maxlength="3000" class="field"></textarea></div>
      <div data-captcha class="col-span-full">
        <label for="f-captcha" class="mb-1.5 block font-semibold">Security code</label>
        <div class="flex flex-wrap items-center gap-2">
          <img data-captcha-img alt="Security code: 5 digits" width="180" height="56" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" class="skeleton h-14 w-45 rounded-xl">
          <button type="button" data-captcha-new aria-label="Show a new code" class="grid size-11 place-items-center rounded-xl border border-[#8397a1] bg-paper hover:bg-lake-50"><?= icon('refresh-cw', 'size-5') ?></button>
          <input id="f-captcha" name="captcha" required inputmode="numeric" autocomplete="off" maxlength="5" pattern="\d{5}" aria-describedby="h-captcha" class="field w-36 text-center text-lg tracking-[0.3em] aria-invalid:border-rhodo-600">
        </div>
        <input type="hidden" name="captcha_token">
        <p id="h-captcha" class="mt-1.5 text-sm text-stone">Type the 5 digits in the picture. Hard to read? Show a new code, or message us on WhatsApp.</p>
      </div>
      <div class="col-span-full">
        <button type="submit" class="btn-primary w-full disabled:opacity-70 sm:w-auto"><?= icon('loader-circle', 'hidden size-5 animate-spin') ?><span>Send enquiry</span></button>
        <p class="mt-3 text-[0.95rem] text-stone">We use your details only to reply. <a href="/privacy-policy/" class="link">Privacy</a>. You can also write to <a href="<?= e(mailto($site['email'])) ?>" class="link"><?= e($site['email']) ?></a> or <a href="<?= $whatsapp ?>" target="_blank" rel="noopener" class="link">WhatsApp</a>.</p>
      </div>
    </form>
    <template data-sent><div role="status" class="rounded-card bg-lake-50 p-7"><?= icon('circle-check', 'size-9 text-[#0f7a40]') ?><h3 class="mt-3">Enquiry sent</h3><p class="mt-2">Thank you. We will reply by email or phone. For a faster reply you can also send the same details on WhatsApp.</p><a data-wa href="<?= $whatsapp ?>" target="_blank" rel="noopener" class="btn mt-4 bg-[#0f7a40] text-white hover:bg-[#0b6033]"><?= brand('whatsapp') ?>Send on WhatsApp</a></div></template>
    </div>
<?php }

/** Start and departure dates in one calendar. Posts `start` and `end` as YYYY-MM-DD; app.js draws the calendar. */
function date_range_field(): void
{ ?>
      <div data-dates class="min-w-0">
        <span id="l-dates" class="mb-1.5 block font-semibold">Travel dates<span class="font-normal text-stone"> (optional)</span></span>
        <input type="hidden" name="start"><input type="hidden" name="end">
        <div class="relative">
          <button type="button" data-open aria-haspopup="dialog" aria-labelledby="l-dates v-dates" class="field flex items-center gap-3 pr-11 text-left aria-invalid:border-rhodo-600">
            <?= icon('calendar-days', 'size-5 shrink-0 text-accent') ?>
            <span id="v-dates" class="truncate text-stone">Choose your dates</span>
          </button>
          <button type="button" data-clear hidden aria-label="Clear dates" class="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full hover:bg-lake-50"><?= icon('x', 'size-4') ?></button>
        </div>
        <dialog id="d-dates" data-light-dismiss aria-labelledby="h-dates" class="m-auto w-full max-w-none bg-paper text-ink backdrop:bg-lake-950/60 max-sm:mb-0 max-sm:rounded-t-panel sm:w-fit sm:rounded-panel">
          <div class="p-4 sm:p-6">
            <div class="mb-2 flex items-center justify-between gap-4">
              <div>
                <h2 id="h-dates" class="text-lg">Choose your dates</h2>
                <p data-hint class="text-sm text-stone" aria-live="polite">Tap the day you arrive</p>
              </div>
              <button type="button" data-dialog-close aria-label="Close" class="grid size-10 place-items-center rounded-full bg-lake-50"><?= icon('x', 'size-5') ?></button>
            </div>
            <div data-calendar class="mx-auto flex w-fit flex-wrap justify-center gap-6"></div>
            <template data-month>
              <div class="w-70">
                <div class="mb-2 flex h-11 items-center justify-between"><p data-title class="pl-2 font-bold"></p><div data-month-nav class="flex"><button type="button" data-step="-1" aria-label="Previous month" class="grid size-10 place-items-center rounded-full text-accent hover:bg-lake-50 disabled:opacity-35"><?= icon('chevron-left', 'size-5') ?></button><button type="button" data-step="1" aria-label="Next month" class="grid size-10 place-items-center rounded-full text-accent hover:bg-lake-50"><?= icon('chevron-right', 'size-5') ?></button></div></div>
                <div data-days class="grid grid-cols-7 text-center"></div>
              </div>
            </template>
            <div class="mt-3 flex justify-between gap-2 border-t border-lake-100 pt-3">
              <button type="button" data-clear class="btn px-4 hover:bg-lake-50">Clear</button>
              <button type="button" data-dialog-close class="btn-primary">Done</button>
            </div>
          </div>
        </dialog>
      </div>
<?php }

function enquiry_section(string $trip): void
{ ?>
    <section id="enquiry" class="wrap section"><div class="mx-auto max-w-4xl rounded-panel bg-lake-50 p-5 sm:p-10"><h2 class="mb-7">Enquire about <?= e($trip) ?></h2><?php enquiry_form($trip) ?></div></section>
<?php }

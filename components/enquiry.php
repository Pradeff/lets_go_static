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
      <p data-summary tabindex="-1" role="alert" hidden class="col-span-full rounded-xl bg-rhodo-50 p-4 text-rhodo-700"></p>
      <div aria-hidden="true" class="absolute -left-[999rem]"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <?php if ($trip): ?><input type="hidden" name="trip" value="<?= e($trip) ?>">
      <?php else: ?>
        <div class="col-span-full"><label for="f-trip" class="mb-1.5 block font-semibold">Trip<span class="font-normal text-stone"> (optional)</span></label><select id="f-trip" name="trip" class="field"><option value="">Not decided yet</option>
          <?php foreach ([...array_column($tours, 'title'), 'One-day private tour', ...array_column($adventures, 'title')] as $t): ?><option><?= e($t) ?></option><?php endforeach ?>
        </select></div>
      <?php endif ?>
      <?php $field('name', 'Your name', ['required' => true, 'autocomplete' => 'name', 'minlength' => 2, 'maxlength' => 80]) ?>
      <?php $field('email', 'Email', ['type' => 'email', 'required' => true, 'autocomplete' => 'email']) ?>
      <?php $field('phone', 'Phone, with country code', ['type' => 'tel', 'required' => true, 'autocomplete' => 'tel', 'maxlength' => 20]) ?>
      <?php $field('people', 'Number of people', ['type' => 'number', 'min' => 1, 'max' => 100, 'inputmode' => 'numeric']) ?>
      <?php date_range_field() ?>
      <div class="col-span-full"><label for="f-message" class="mb-1.5 block font-semibold">Your requirements<span class="font-normal text-stone"> (optional)</span></label><textarea id="f-message" name="message" rows="<?= $compact ? 3 : 4 ?>" maxlength="3000" class="field"></textarea></div>
      <div class="col-span-full">
        <button type="submit" class="btn-primary w-full disabled:opacity-70 sm:w-auto"><?= icon('loader-circle', 'hidden size-5 animate-spin') ?><span>Send enquiry</span></button>
        <p class="mt-3 text-[0.95rem] text-stone">We use your details only to reply. <a href="/privacy-policy/" class="link">Privacy</a>. You can also write to <a href="mailto:<?= e($site['email']) ?>" class="link"><?= e($site['email']) ?></a> or <a href="<?= $whatsapp ?>" target="_blank" rel="noopener" class="link">WhatsApp</a>.</p>
      </div>
    </form>
    <template data-sent><div role="status" class="rounded-card bg-lake-50 p-7"><?= icon('circle-check', 'size-9 text-[#0f7a40]') ?><h3 class="mt-3">Enquiry sent</h3><p class="mt-2">Thank you. We will reply by email or phone. If it is urgent, message us on <a href="<?= $whatsapp ?>" target="_blank" rel="noopener" class="link">WhatsApp</a>.</p></div></template>
    </div>
<?php }

/** Start and departure dates in one calendar. Posts `start` and `end` as YYYY-MM-DD; app.js draws the calendar. */
function date_range_field(): void
{ ?>
      <div data-dates class="col-span-full">
        <span id="l-dates" class="mb-1.5 block font-semibold">Travel dates<span class="font-normal text-stone"> (optional)</span></span>
        <input type="hidden" name="start"><input type="hidden" name="end">
        <div class="relative">
          <button type="button" data-open aria-haspopup="dialog" aria-labelledby="l-dates v-dates" class="field flex items-center gap-3 pr-11 text-left aria-invalid:border-rhodo-600">
            <?= icon('calendar-days', 'size-5 shrink-0 text-rhodo-600') ?>
            <span id="v-dates" class="text-stone">Choose your start and departure dates</span>
          </button>
          <button type="button" data-clear hidden aria-label="Clear dates" class="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full hover:bg-lake-50"><?= icon('x', 'size-4') ?></button>
        </div>
        <dialog id="d-dates" data-light-dismiss aria-labelledby="h-dates" class="m-auto w-full max-w-none bg-white text-lake-950 backdrop:bg-lake-950/60 max-sm:mb-0 max-sm:rounded-t-panel sm:w-fit sm:rounded-panel">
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
                <div class="mb-2 flex h-11 items-center justify-between"><p data-title class="pl-2 font-bold"></p><div data-month-nav class="flex"><button type="button" data-step="-1" aria-label="Previous month" class="grid size-10 place-items-center rounded-full text-rhodo-600 hover:bg-lake-50 disabled:opacity-35"><?= icon('chevron-left', 'size-5') ?></button><button type="button" data-step="1" aria-label="Next month" class="grid size-10 place-items-center rounded-full text-rhodo-600 hover:bg-lake-50"><?= icon('chevron-right', 'size-5') ?></button></div></div>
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

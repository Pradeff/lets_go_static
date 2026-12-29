<?php
// Sticky header with dropdowns on wide screens and an off-canvas menu on small ones. assets/app.js opens and closes them.
// A menu entry: label, href; `items` makes a submenu (any depth); `mega` shows the submenu as columns on wide screens.

const MENU_PANEL = 'rounded-card border border-lake-100 bg-paper p-1.5 shadow-[0_18px_40px_-18px_rgb(10_35_49/0.45)]';
const MENU_ROW = 'flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-[0.95rem] hover:bg-lake-50 aria-[current]:font-bold aria-[current]:text-accent';

function menu_hrefs(array $item): array
{
    return [...(isset($item['href']) ? [$item['href']] : []), ...array_merge([], ...array_map('menu_hrefs', $item['items'] ?? []))];
}

function current_attr(?string $href): string
{
    return $href === $GLOBALS['path'] ? ' aria-current="page"' : '';
}

/** Desktop dropdown; an entry with its own items opens a flyout to the side on hover or keyboard focus */
function menu_dropdown(array $list): void
{ ?>
    <ul class="<?= MENU_PANEL ?> min-w-56">
      <?php foreach ($list as $sub): ?>
        <li class="group/sub relative">
          <a href="<?= e($sub['href']) ?>"<?= current_attr($sub['href']) ?> class="<?= MENU_ROW ?>"><?= e($sub['label']) ?><?= isset($sub['items']) ? icon('chevron-right', 'size-4 text-stone') : '' ?></a>
          <?php if (isset($sub['items'])): ?><div class="invisible absolute top-0 left-full pl-1.5 opacity-0 transition group-focus-within/sub:visible group-focus-within/sub:opacity-100 group-hover/sub:visible group-hover/sub:opacity-100"><?php menu_dropdown($sub['items']) ?></div><?php endif ?>
        </li>
      <?php endforeach ?>
    </ul>
<?php }

function menu_mega(array $list): void
{ ?>
    <div class="<?= MENU_PANEL ?> absolute inset-x-0 top-full mt-2 grid grid-cols-4 gap-x-4 p-4">
      <?php foreach ($list as $col): ?>
        <div>
          <a href="<?= e($col['href']) ?>"<?= current_attr($col['href']) ?> class="block border-b border-lake-100 px-3 pb-2 font-display font-extrabold hover:text-accent"><?= e($col['label']) ?></a>
          <?php if (isset($col['items'])): ?><ul class="mt-1"><?php foreach ($col['items'] as $l): ?><li><a href="<?= e($l['href']) ?>"<?= current_attr($l['href']) ?> class="<?= MENU_ROW ?> py-1.5"><?= e($l['label']) ?></a></li><?php endforeach ?></ul><?php endif ?>
        </div>
      <?php endforeach ?>
    </div>
<?php }

/** Off-canvas menu: every level folds open in place */
function menu_tree(array $list, int $depth = 0): void
{ ?>
    <ul class="<?= $depth ? 'ml-3 border-l border-lake-100 pl-2' : 'divide-y divide-lake-100' ?>">
      <?php foreach ($list as $item): ?>
        <li>
          <?php if (isset($item['items'])): ?>
            <details class="group/d"<?= in_array($GLOBALS['path'], menu_hrefs($item), true) ? ' open' : '' ?>>
              <summary class="flex list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden <?= $depth ? 'py-2' : 'py-3 font-semibold' ?>"><?= e($item['label']) ?><?= icon('chevron-down', 'size-4 shrink-0 transition-transform group-open/d:rotate-180') ?></summary>
              <div class="pb-2"><?php menu_tree(isset($item['href']) ? [['label' => 'See all', 'href' => $item['href']], ...$item['items']] : $item['items'], $depth + 1) ?></div>
            </details>
          <?php else: ?>
            <a href="<?= e($item['href']) ?>"<?= current_attr($item['href']) ?> class="block aria-[current]:text-accent <?= $depth ? 'py-2' : 'py-3 font-semibold' ?>"><?= e($item['label']) ?></a>
          <?php endif ?>
        </li>
      <?php endforeach ?>
    </ul>
<?php }

function header_nav(array $items): void
{
    global $site, $path;
    $phone = $site['phones'][0]; ?>
<header class="group sticky top-0 z-40 px-2 pt-2 sm:px-4 sm:pt-3">
  <nav data-nav aria-label="Main" class="relative mx-auto flex max-w-[86rem] items-center justify-between gap-3 rounded-full border border-lake-100 bg-paper py-1.5 pr-1.5 pl-2 shadow-[0_6px_24px_-12px_rgb(10_35_49/0.35)] transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 group-data-scrolled:liquid-glass">
    <a href="/" class="flex items-center gap-2 rounded-full">
      <?= img('logo', '40px', 'size-10 rounded-full bg-transparent', '', true) ?>
      <span class="leading-tight"><span class="block font-display font-extrabold"><?= e($site['name']) ?></span><span class="block text-xs text-stone max-sm:hidden"><?= e($site['company']) ?></span></span>
    </a>
    <ul class="hidden items-center lg:flex">
      <?php foreach ($items as $item): ?>
        <li class="<?= empty($item['mega']) ? 'relative' : '' ?>">
          <?php if (isset($item['items'])): ?>
            <button type="button" data-menu aria-expanded="false" class="flex min-h-10 items-center gap-1 rounded-full px-3 text-[0.95rem] font-semibold hover:bg-lake-50 aria-expanded:[&>svg]:rotate-180 <?= in_array($path, menu_hrefs($item), true) ? 'text-accent' : '' ?>"><?= e($item['label']) ?><?= icon('chevron-down', 'size-4 transition-transform') ?></button>
            <?php if (!empty($item['mega'])): ?><div hidden class="contents"><?php menu_mega($item['items']) ?></div>
            <?php else: ?><div hidden class="absolute top-full left-0 mt-2"><?php menu_dropdown($item['items']) ?></div><?php endif ?>
          <?php else: ?>
            <a href="<?= e($item['href']) ?>"<?= current_attr($item['href']) ?> class="flex min-h-10 items-center rounded-full px-3 text-[0.95rem] font-semibold hover:bg-lake-50 aria-[current]:text-accent"><?= e($item['label']) ?></a>
          <?php endif ?>
        </li>
      <?php endforeach ?>
    </ul>
    <div class="flex items-center gap-1.5">
      <a href="<?= e(tel($phone)) ?>" class="btn px-3 hover:bg-lake-50 max-xl:hidden"><?= icon('phone', 'size-4') ?><?= e($phone['show']) ?></a>
      <button type="button" data-theme-toggle aria-label="Colour theme: system" class="grid size-10 place-items-center rounded-full hover:bg-lake-50"><span data-theme-icon="system"><?= icon('monitor', 'size-5') ?></span><span data-theme-icon="light"><?= icon('sun', 'size-5') ?></span><span data-theme-icon="dark"><?= icon('moon', 'size-5') ?></span></button>
      <a href="/contact/" class="btn-primary max-sm:hidden">Plan my trip</a>
      <button type="button" data-dialog-open="drawer" aria-label="Open menu" class="grid size-10 place-items-center rounded-full bg-lake-50 lg:hidden"><?= icon('menu', 'size-5') ?></button>
    </div>
  </nav>

  <dialog id="drawer" data-light-dismiss aria-label="Menu" class="ml-auto h-dvh max-h-none w-[min(21rem,88vw)] max-w-none rounded-l-panel bg-paper text-ink backdrop:bg-lake-950/60 open:animate-[drawer_.2s_ease-out]">
    <div class="flex min-h-full flex-col p-4">
      <div class="flex items-center justify-between"><p class="font-display text-lg font-extrabold">Menu</p><button type="button" data-dialog-close aria-label="Close menu" class="grid size-10 place-items-center rounded-full bg-lake-50"><?= icon('x', 'size-5') ?></button></div>
      <div class="my-3"><?php menu_tree($items) ?></div>
      <div class="mt-auto grid gap-2"><a href="/contact/" class="btn-primary">Plan my trip</a><a href="<?= e(tel($phone)) ?>" class="btn-outline"><?= icon('phone', 'size-4') ?><?= e($phone['show']) ?></a></div>
    </div>
  </dialog>
</header>
<?php }

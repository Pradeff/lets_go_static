// Everything that moves on the site. The PHP pages are complete without it; this only adds behaviour.
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Dialogs: [data-dialog-open="id"] opens, [data-dialog-close] closes, a click on the backdrop closes a [data-light-dismiss] dialog
document.addEventListener("click", (e) => {
  const opener = e.target.closest("[data-dialog-open]");
  if (opener) document.getElementById(opener.dataset.dialogOpen).showModal();
  if (e.target.closest("[data-dialog-close]") || e.target.matches("dialog[data-light-dismiss]") || e.target.closest("#drawer a")) e.target.closest("dialog")?.close();
});

// Header dropdowns: one open at a time; Escape or a click elsewhere closes them
const closeMenus = () => $$("[data-nav] [data-menu][aria-expanded=true]").forEach((b) => { b.setAttribute("aria-expanded", "false"); b.nextElementSibling.hidden = true; });
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-nav] [data-menu]");
  if (!button) return;
  const open = button.getAttribute("aria-expanded") !== "true";
  closeMenus();
  if (open) { button.setAttribute("aria-expanded", "true"); button.nextElementSibling.hidden = false; }
});
document.addEventListener("pointerdown", (e) => e.target.closest("[data-nav]") || closeMenus());
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenus());

// Colour theme: the header button cycles system -> light -> dark and remembers the choice
const themes = ["system", "light", "dark"], root = document.documentElement;
const labelTheme = () => $$("[data-theme-toggle]").forEach((b) => b.setAttribute("aria-label", `Colour theme: ${root.dataset.theme}. Change`));
labelTheme();
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-theme-toggle]")) return;
  root.dataset.theme = themes[(themes.indexOf(root.dataset.theme) + 1) % themes.length];
  try { localStorage.theme = root.dataset.theme; } catch {}
  labelTheme();
});

// Number fields with - and + buttons
document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-step-by]");
  if (!button) return;
  const input = $("input", button.parentElement);
  button.dataset.stepBy > 0 ? input.stepUp() : input.stepDown(); // stays within min and max
  input.dispatchEvent(new Event("input", { bubbles: true }));
});

// Back to top
const checkTop = () => {
  const show = scrollY > 600, toTop = $("[data-back-to-top]");
  ["pointer-events-none", "translate-y-2", "opacity-0"].forEach((c) => toTop.classList.toggle(c, !show));
  toTop.tabIndex = show ? 0 : -1;
  toTop.setAttribute("aria-hidden", String(!show));
  $("[data-nav]")?.parentElement.toggleAttribute("data-scrolled", scrollY > 80); // navbar turns to liquid glass once the page scrolls
};
addEventListener("scroll", checkTop, { passive: true });
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-back-to-top]")) return;
  scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
  $("#main").focus({ preventScroll: true });
});

const loaded = (img) => img.classList.remove("skeleton");
document.addEventListener("load", (e) => e.target.tagName === "IMG" && loaded(e.target), true);
document.addEventListener("error", (e) => e.target.tagName === "IMG" && loaded(e.target), true);

// Photo galleries open in Fancybox, which is loaded on the first click
let fancybox;
const loadFancybox = () => (fancybox ??= new Promise((resolve, reject) => {
  document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/assets/vendor/fancybox.css" }));
  document.head.append(Object.assign(document.createElement("script"), { src: "/assets/vendor/fancybox.umd.js", onload: () => resolve(window.Fancybox), onerror: reject }));
}));
document.addEventListener("click", async (e) => {
  const link = e.target.closest("[data-gallery] a");
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return; // let the visitor open the photo in a new tab
  e.preventDefault();
  const links = $$("a", link.closest("[data-gallery]"));
  try {
    (await loadFancybox()).show(links.map((a) => ({ src: a.href, caption: a.dataset.caption, type: "image" })), { startIndex: links.indexOf(link) });
  } catch { location.href = link.href; }
});


// Everything below binds to elements inside the page, so it runs again each time the router swaps in a new page
function init() {
checkTop();

// Images shimmer (.skeleton) until they arrive; this stops the shimmer once each one has loaded or failed
$$("img.skeleton").forEach((img) => img.complete && loaded(img));

// "On this page": the pill of the section in the middle of the screen gets aria-current, and scrolls into the row
const toc = $("[data-toc]");
if (toc) {
  const row = $("ul", toc), links = $$("a", toc);
  const spy = new IntersectionObserver((entries) => {
    if (!toc.isConnected) return spy.disconnect(); // the router swapped in another page
    for (const en of entries.filter((en) => en.isIntersecting)) for (const a of links) {
      if (a.hash !== `#${en.target.id}`) { a.removeAttribute("aria-current"); continue; }
      a.setAttribute("aria-current", "true"); // Tailwind's aria-current: matches only ="true"
      // the row's own scroll, not scrollIntoView, which would also move the page
      row.scrollTo({ left: a.parentElement.offsetLeft - 16, behavior: reducedMotion() ? "auto" : "smooth" });
    }
  }, { rootMargin: "-45% 0px -54% 0px" });
  links.forEach((a) => { const s = document.getElementById(a.hash.slice(1)); if (s) spy.observe(s); });
}

// Carousels scroll natively; the buttons only call scrollBy
for (const carousel of $$("[data-carousel]")) {
  const row = $("ul", carousel);
  const [prev, next] = $$("[data-move]", carousel);
  const measure = () => { prev.disabled = row.scrollLeft < 8; next.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8; };
  row.addEventListener("scroll", measure, { passive: true });
  new ResizeObserver(measure).observe(row);
  carousel.addEventListener("click", (e) => { const b = e.target.closest("[data-move]"); if (b) row.scrollBy({ left: b.dataset.move * row.clientWidth * 0.8, behavior: "smooth" }); });
}

// Home hero: slides cross-fade every 6 s, paused while pointed at or focused, stopped once the visitor picks one.
// Later photos come out of their <template> just before they are shown.
const hero = $("[data-hero]");
if (hero) {
  const texts = JSON.parse(hero.dataset.hero);
  let current = 0, held = false, timer;
  const load = (i) => { const t = $(`template[data-later="${i}"]`, hero); t?.replaceWith(t.content.cloneNode(true)); return $(`[data-photo="${i}"] img`, hero); };
  const show = async (i) => {
    if (i === current) return;
    current = i;
    await load(i).decode().catch(() => {}); // fade to a photo that is ready, not half-loaded
    if (current !== i) return; // a newer slide was picked meanwhile
    $$("[data-photo]", hero).forEach((p) => p.classList.toggle("opacity-0", p.dataset.photo !== String(i)));
    $$("[data-slide]", hero).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.slide === String(i))));
    $$("[data-fade]", hero).forEach((el) => el.classList.add("opacity-0"));
    setTimeout(() => {
      const t = texts[current];
      $("[data-heading]", hero).textContent = t.heading;
      $("[data-text]", hero).textContent = t.text;
      $("[data-caption]", hero).textContent = t.caption;
      Object.assign($("[data-link]", hero), { href: t.href, textContent: t.link });
      $$("[data-fade]", hero).forEach((el) => el.classList.remove("opacity-0"));
    }, reducedMotion() ? 0 : 300);
  };
  const slideOf = (e) => e.target.closest?.("[data-slide]")?.dataset.slide;
  hero.addEventListener("pointerover", (e) => slideOf(e) && load(slideOf(e)));
  hero.addEventListener("click", (e) => { const i = slideOf(e); if (i !== undefined) { clearInterval(timer); show(+i); } });
  hero.addEventListener("pointerenter", () => (held = true));
  hero.addEventListener("pointerleave", () => (held = false));
  hero.addEventListener("focusin", (e) => { held = true; slideOf(e) && load(slideOf(e)); });
  hero.addEventListener("focusout", () => (held = false));
  if (!reducedMotion()) timer = setInterval(() => !hero.isConnected ? clearInterval(timer) : held || document.hidden || show((current + 1) % texts.length), 6000);
}

// Tabs (the trek comparison on the home page)
for (const tabs of $$("[data-tabs]")) {
  tabs.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-tab]");
    if (!tab) return;
    $$("[data-tab]", tabs).forEach((b) => b.setAttribute("aria-pressed", String(b === tab)));
    $$("[data-panel]", tabs).forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
  });
}

// Elevation charts: drag along the line, or use the slider under it
for (const chart of $$("[data-elevation]")) {
  const points = JSON.parse(chart.dataset.elevation);
  const input = $("input", chart), track = $("[data-track]", chart);
  const show = (i) => {
    const p = points[i];
    input.value = i;
    input.setAttribute("aria-valuetext", p.text);
    $("[data-alt]", chart).textContent = p.alt;
    $("[data-head]", chart).textContent = p.head;
    $("[data-name]", chart).textContent = p.name;
    $("[data-line]", chart).style.left = `${p.x}%`;
    Object.assign($("[data-dot]", chart).style, { left: `${p.x}%`, top: `${p.y}%` });
  };
  const pick = (e) => { const box = track.getBoundingClientRect(); show(Math.max(0, Math.min(points.length - 1, Math.round(((e.clientX - box.left) / box.width) * (points.length - 1))))); };
  input.addEventListener("input", () => show(+input.value));
  track.addEventListener("pointermove", pick);
  track.addEventListener("pointerdown", pick);
}

// All trips: filters and sorting fetch the filtered page and swap the list in place, so the page does not jump
const explorer = $("[data-explorer]");
async function explore(url) {
  const focused = document.activeElement?.dataset.key, results = $("[data-swap=results]", explorer);
  results.setAttribute("aria-busy", "true");
  try {
    const page = new DOMParser().parseFromString(await (await fetch(url)).text(), "text/html");
    for (const part of $$("[data-swap]", page)) $(`[data-swap="${part.dataset.swap}"]`, explorer).innerHTML = part.innerHTML;
    history.replaceState(history.state, "", url);
    shown = location.pathname + location.search;
    if (focused) ($(`[data-key="${focused}"]`, explorer) ?? $("[data-swap=filters] a", explorer))?.focus();
  } catch { location.href = url; }
  results.removeAttribute("aria-busy");
}
explorer?.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-key]");
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  explore(link.href);
});
explorer?.addEventListener("change", (e) => {
  const form = e.target.closest("form");
  if (e.target.matches("[data-autosubmit]")) explore(`${form.action}?${new URLSearchParams(new FormData(form))}`);
});

// Enquiry form: checks each field as the visitor types (same rules as api/enquiry.php), loads a one-use captcha,
// and sends only when everything passes. The server checks it all again.
const enquiryRules = {
  name: (v) => v.length < 2 || v.length > 80 ? "Enter your name." : /[<>@/\\]|https?:|www\.|\d{3}/i.test(v) ? "Enter your name only, without links or numbers." : "",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter an email address like name@example.com.",
  phone: (v) => /^\+?[\d\s().-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7 ? "" : "Enter a phone number with at least 7 digits.",
  people: (v) => v === "" || (/^\d+$/.test(v) && +v >= 1 && +v <= 100) ? "" : "Enter a number of people from 1 to 100.",
  message: (v) => v.length > 3000 ? "Shorten your message to 3,000 characters." : /<\s*\/?\s*[a-z][^>]*>|\[\/?url|\[\/?link/i.test(v) || (v.match(/https?:\/\/|www\./gi) || []).length > 2 ? "Remove the links or HTML from your message. Up to two links are fine." : "",
  captcha: (v) => /^\d{5}$/.test(v) ? "" : "Type the 5 digits shown in the picture.",
};
for (const box of $$("[data-enquiry]")) {
  const form = $("form", box), summary = $("[data-summary]", form), submit = $("[type=submit]", form), img = $("[data-captcha-img]", form);
  const touched = new Set();
  form.noValidate = true; // our messages replace the browser's bubbles

  const showError = (name, message) => {
    const dates = name === "start" || name === "end", key = dates ? "dates" : name;
    const field = dates ? $("[data-dates] [data-open]", form) : form.elements[name];
    if (!field) return;
    field.dataset.describedby ??= field.getAttribute("aria-describedby") ?? "";
    let p = $(`#e-${key}`, form);
    if (!message) {
      p?.remove();
      field.removeAttribute("aria-invalid");
      field.dataset.describedby ? field.setAttribute("aria-describedby", field.dataset.describedby) : field.removeAttribute("aria-describedby");
      return;
    }
    if (!p) {
      p = Object.assign(document.createElement("p"), { id: `e-${key}`, className: "mt-1 text-accent" });
      p.dataset.error = "";
      (dates ? field.parentElement : field.closest("[data-stepper]") ?? (name === "captcha" ? field.parentElement : field)).after(p);
    }
    p.textContent = message;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", `${p.id} ${field.dataset.describedby}`.trim());
  };
  const check = (name) => { const el = form.elements[name]; const message = enquiryRules[name](el.value.trim()); showError(name, message); return !message; };
  form.addEventListener("focusout", (e) => { const n = e.target.name; if (n in enquiryRules && (e.target.value || touched.has(n))) { touched.add(n); check(n); } });
  form.addEventListener("input", (e) => { const n = e.target.name; if (touched.has(n)) check(n); });

  const loadCaptcha = async () => {
    form.elements.captcha.value = "";
    form.elements.captcha_token.value = "";
    touched.delete("captcha");
    showError("captcha", "");
    img.classList.add("skeleton");
    try {
      const c = await (await fetch("/api/captcha.php", { cache: "no-store" })).json();
      img.src = c.image;
      form.elements.captcha_token.value = c.token;
    } catch {
      img.classList.remove("skeleton");
      showError("captcha", "The security code could not load. Show a new code, or message us on WhatsApp.");
    }
  };
  $("[data-captcha-new]", form).addEventListener("click", () => { loadCaptcha(); form.elements.captcha.focus(); });
  // Not while the page is prerendered in the background: the code would be old by the time the visitor sees it
  document.prerendering ? document.addEventListener("prerenderingchange", loadCaptcha, { once: true }) : loadCaptcha();
  addEventListener("pageshow", (e) => e.persisted && form.isConnected && loadCaptcha()); // back from another page: the old code may be used

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    summary.hidden = true;
    showError("start", ""); // dates are checked by the server only
    const invalid = Object.keys(enquiryRules).filter((n) => { touched.add(n); return !check(n); });
    if (invalid.length) {
      summary.textContent = "Check the fields marked below and send again.";
      summary.hidden = false;
      return form.elements[invalid[0]].focus();
    }
    submit.disabled = true;
    $("svg", submit).classList.remove("hidden");
    $("span", submit).textContent = "Sending…";
    let errors;
    try {
      const data = new FormData(form);
      const result = await (await fetch(form.action, { method: "POST", body: data })).json();
      if (result.ok) {
        const labels = { trip: "Trip", name: "Name", email: "Email", phone: "Phone", start: "Start date", end: "Departure date", people: "People", message: "Requirements" };
        const text = ["Hello, I just sent an enquiry on your website.", ...Object.entries(labels).filter(([k]) => data.get(k)?.trim()).map(([k, l]) => `${l}: ${data.get(k).trim()}`)].join("\n");
        box.replaceChildren($("template[data-sent]", box).content.cloneNode(true));
        const wa = $("[data-wa]", box), url = new URL(wa.href);
        wa.href = `${url.origin}${url.pathname}?text=${encodeURIComponent(text)}`;
        return;
      }
      errors = { form: "Check the fields marked below and send again.", ...result.errors };
    } catch {
      errors = { form: "Your enquiry could not be sent. Please use WhatsApp or email below. Your details are still in the form." };
    }
    submit.disabled = false;
    $("svg", submit).classList.add("hidden");
    $("span", submit).textContent = "Send enquiry";
    // The server used up the code if it checked it, or something went wrong: show a fresh one
    if (errors.captcha || Object.keys(errors).length === 1) { const m = errors.captcha; await loadCaptcha(); if (m) showError("captcha", m); }
    for (const [name, message] of Object.entries(errors)) if (name !== "form") showError(name, message);
    summary.textContent = errors.form;
    summary.hidden = false;
    summary.focus();
  });
}

// Date range picker: a calendar in a dialog, Monday first, no days before today
for (const box of $$("[data-dates]")) {
  const dialog = $("dialog", box), calendar = $("[data-calendar]", box), monthTemplate = $("template[data-month]", box);
  const [startInput, endInput] = $$("input[type=hidden]", box);
  let from = null, to = null, view, months = 1, today;
  const iso = (d) => (d ? d.toLocaleDateString("en-CA") : ""); // YYYY-MM-DD in the visitor's own time zone
  const nice = (d) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const sameDay = (a, b) => a && b && a.getTime() === b.getTime();

  function update() {
    startInput.value = iso(from);
    endInput.value = iso(to);
    const value = from ? `${nice(from)} – ${to ? nice(to) : "choose a departure date"}` : "";
    const shown = $("#v-dates", box);
    shown.textContent = value || "Choose your dates";
    shown.title = value;
    shown.classList.toggle("text-stone", !value);
    $("button[data-clear]", box).hidden = !from;
    const nights = from && to ? Math.round((to - from) / 864e5) : 0;
    $("[data-hint]", box).textContent = !from ? "Tap the day you arrive" : !to ? "Now tap the day you leave" : `${nights + 1} days, ${nights} ${nights === 1 ? "night" : "nights"}`;
    if (dialog.open) draw();
  }

  function draw() {
    calendar.replaceChildren();
    for (let m = 0; m < months; m++) {
      const first = new Date(view.getFullYear(), view.getMonth() + m, 1);
      const month = monthTemplate.content.cloneNode(true);
      $("[data-title]", month).textContent = first.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
      const [back, forward] = $$("[data-step]", month);
      back.disabled = first <= new Date(today.getFullYear(), today.getMonth(), 1);
      back.hidden = m > 0;
      forward.hidden = m < months - 1;
      const grid = $("[data-days]", month);
      for (const name of ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]) {
        const label = Object.assign(document.createElement("span"), { className: "py-2 text-sm text-stone", textContent: name });
        label.setAttribute("aria-hidden", "true"); // each day button says its full date
        grid.append(label);
      }
      for (let i = 0; i < (first.getDay() + 6) % 7; i++) grid.append(document.createElement("span"));
      for (let d = new Date(first); d.getMonth() === first.getMonth(); d.setDate(d.getDate() + 1)) {
        const day = new Date(d), cell = document.createElement("div"), button = document.createElement("button");
        const ends = sameDay(day, from) || sameDay(day, to);
        if (from && to && day >= from && day <= to && from < to) cell.className = `in-range ${sameDay(day, from) ? "range-start" : ""} ${sameDay(day, to) ? "range-end" : ""}`;
        Object.assign(button, { type: "button", className: "day", textContent: day.getDate(), disabled: day < today, tabIndex: -1 });
        button.dataset.date = iso(day);
        button.setAttribute("aria-label", day.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
        button.setAttribute("aria-selected", String(!!ends));
        if (sameDay(day, today)) button.setAttribute("aria-current", "date");
        cell.append(button);
        grid.append(cell);
      }
      calendar.append(month);
    }
    const focusable = $(`[data-date="${iso(from)}"]`, calendar) ?? $(`[data-date="${iso(today)}"]`, calendar) ?? $(".day:not(:disabled)", calendar);
    if (focusable) focusable.tabIndex = 0;
  }

  const focusDate = (date) => {
    if (date < today) return;
    const months0 = (date.getFullYear() - view.getFullYear()) * 12 + date.getMonth() - view.getMonth();
    if (months0 < 0 || months0 >= months) { view = new Date(date.getFullYear(), date.getMonth(), 1); draw(); }
    $$(".day", calendar).forEach((b) => (b.tabIndex = -1));
    const button = $(`[data-date="${iso(date)}"]`, calendar);
    button.tabIndex = 0;
    button.focus();
  };

  $("[data-open]", box).addEventListener("click", () => {
    today = new Date();
    today.setHours(0, 0, 0, 0);
    months = matchMedia("(min-width: 640px)").matches ? 2 : 1;
    view = new Date((from ?? today).getFullYear(), (from ?? today).getMonth(), 1);
    draw();
    dialog.showModal();
    $("[tabindex='0']", calendar)?.focus();
  });
  calendar.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) { view = new Date(view.getFullYear(), view.getMonth() + +step.dataset.step, 1); return draw(); }
    const button = e.target.closest(".day");
    if (!button) return;
    const [y, m, d] = button.dataset.date.split("-").map(Number);
    const day = new Date(y, m - 1, d);
    if (!from || to) [from, to] = [day, null];
    else if (day < from) [from, to] = [day, from];
    else to = day;
    update();
    $(`[data-date="${iso(day)}"]`, calendar)?.focus();
  });
  calendar.addEventListener("keydown", (e) => {
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const button = e.target.closest(".day");
    if (!move || !button) return;
    e.preventDefault();
    const [y, m, d] = button.dataset.date.split("-").map(Number);
    focusDate(new Date(y, m - 1, d + move));
  });
  $$("[data-clear]", box).forEach((b) => b.addEventListener("click", () => { from = to = null; update(); }));
}
}
init();

// Client-side navigation, like Next.js <Link>: pointing at an internal link prefetches its page, and a click swaps the
// new <body> in place, so the browser never shows its loading spinner. Anything unexpected falls back to a normal page load.
const pages = new Map(); // url -> { at, page: Promise<{ url, html }> }
const routable = (a) => a instanceof HTMLAnchorElement && (!a.target || a.target === "_self") && !a.hasAttribute("download")
  && a.origin === location.origin && !/^\/api\/|\.\w+$/.test(a.pathname); // pages only, not photos, feeds or the API
const getPage = (href) => {
  const url = href.split("#")[0], hit = pages.get(url);
  if (hit && Date.now() - hit.at < 5 * 60e3) return hit.page; // shortcut: 5-minute cache, enough for a static site
  const page = fetch(url).then(async (r) => {
    if (!r.headers.get("content-type")?.includes("text/html")) throw new Error("not a page");
    return { url: r.url, html: await r.text() }; // r.url: after the server's trailing-slash redirect
  });
  page.catch(() => pages.delete(url));
  pages.set(url, { at: Date.now(), page });
  return page;
};
const prefetch = (e) => { const a = e.target.closest?.("a[href]"); if (routable(a)) getPage(a.href).catch(() => {}); };
for (const type of ["pointerover", "touchstart", "focusin"]) document.addEventListener(type, prefetch, { passive: true });

let shown = location.pathname + location.search, ticket = 0, saveTimer;
history.scrollRestoration = "manual";
if (history.state?.scroll && !location.hash) scrollTo(0, history.state.scroll); // a reload of a page reached by the router
addEventListener("scroll", () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => history.replaceState({ ...history.state, scroll: scrollY }, ""), 200); }, { passive: true });

async function go(href, { push = true, scroll = 0 } = {}) {
  const mine = ++ticket;
  let page;
  try { page = await getPage(href); } catch { return location.assign(href); }
  if (mine !== ticket) return; // a newer click won
  const doc = new DOMParser().parseFromString(page.html, "text/html"), hash = new URL(href).hash;
  const swap = () => {
    clearTimeout(saveTimer);
    if (push) { history.replaceState({ ...history.state, scroll: scrollY }, ""); history.pushState({ scroll: 0 }, "", page.url + hash); }
    shown = location.pathname + location.search;
    document.title = doc.title;
    const head = "meta[name=description], meta[name=robots], meta[property], meta[name^='twitter:'], link[rel=canonical]";
    $$(head, document.head).forEach((el) => el.remove());
    document.head.append(...$$(head, doc.head));
    document.body.replaceWith(doc.body);
    init();
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    target ? target.scrollIntoView() : scrollTo(0, scroll);
    if (push) $("#main").focus({ preventScroll: true }); // screen readers start at the new content
  };
  document.startViewTransition ? document.startViewTransition(swap) : swap();
}

// Registered last, so the gallery, trip filters and other handlers above can claim a click first with preventDefault
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !routable(a)) return;
  if (a.pathname === location.pathname && a.search === location.search && a.hash) return; // a jump within this page
  e.preventDefault();
  go(a.href, { push: a.href !== location.href });
});
addEventListener("popstate", (e) => {
  if (location.pathname + location.search === shown) return; // only the #hash changed (or Fancybox closed)
  go(location.href, { push: false, scroll: e.state?.scroll ?? 0 });
});

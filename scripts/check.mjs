// Tests a running copy of the built site: pages, links, files, SEO tags, old addresses and the enquiry form.
//   npm run check -- http://localhost:8000
import { readFile } from "node:fs/promises";

const base = (process.argv[2] ?? "http://localhost:8000").replace(/\/$/, "");
const site = JSON.parse(await readFile("data/site.json", "utf8")).url;
const problems = [];
const expect = (ok, message) => ok || problems.push(message);
const get = (path, options) => fetch(base + path, { redirect: "manual", ...options });
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

const map = [...(await (await get("/sitemap.xml")).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(site, ""));
expect(map.length > 40, "The sitemap is missing pages");
const queue = [...map], pages = new Set(), files = new Map(), titles = new Map(), descriptions = new Map();
while (queue.length) {
  const path = queue.shift();
  if (pages.has(path)) continue;
  pages.add(path);
  const response = await get(path);
  const html = await response.text();
  if (response.status !== 200) { problems.push(`${path} returned ${response.status}`); continue; }
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "");
  expect((body.match(/<h1[\s>]/g) ?? []).length === 1, `${path} does not have exactly one h1`);
  let level = 1;
  for (const [, n] of (body.match(/<main[\s\S]*<\/main>/)?.[0] ?? "").matchAll(/<h([1-6])[\s>]/g)) { expect(+n <= level + 1, `${path} skips from h${level} to h${n}`); level = +n; }
  expect(!/<img(?![^>]*\balt=)/.test(body), `${path} has an image without alt`);
  expect(!/lorem|undefined|\[object/i.test(body), `${path} shows filler or broken text`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  expect(canonical?.startsWith(site) && map.includes(canonical.replace(site, "") || "/"), `${path} has a wrong canonical address: ${canonical}`);
  for (const [name, pattern, seen] of [["title", /<title>(.*?)<\/title>/, titles], ["description", /<meta name="description" content="([^"]+)"/, descriptions]]) {
    const value = html.match(pattern)?.[1];
    expect(value, `${path} has no ${name}`);
    expect(!seen.has(value), `${path} and ${seen.get(value)} have the same ${name}`);
    seen.set(value, path);
  }
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) try { JSON.parse(json); } catch { problems.push(`${path} has invalid structured data`); }
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  expect(new Set(ids).size === ids.length, `${path} repeats an id`);
  for (const [, hash] of body.matchAll(/href="#([^"]+)"/g)) expect(ids.includes(hash), `${path} links to missing #${hash}`);
  for (const [, attribute, value] of html.matchAll(/\s(href|src|poster|srcSet|srcset)="(\/[^"]*)"/g)) {
    const links = attribute.toLowerCase() === "srcset" ? value.split(",").map((s) => s.trim().split(" ")[0]) : [value];
    for (const link of links.map((l) => decode(l).split("#")[0])) /\.\w+(\?.*)?$/.test(link) ? files.set(link, path) : link.startsWith("//") || queue.push(link.split("?")[0]);
  }
}
for (const [file, page] of files) expect((await get(file, { method: "HEAD" })).status === 200, `${page} uses missing file ${file}`);
for (const path of pages) expect(map.includes(path) || path === "/tours/darjeeling-tours-darjeeling-and-sikkim/", `${path} is not in the sitemap`);

// 404s and old WordPress addresses need Apache, so they are skipped on `npm run preview`
const rules = [...(await readFile(".htaccess", "utf8")).matchAll(/^RewriteRule \^([\w\\/-]+)\/\?\$ (\S+) \[(R=301|G),L\]$/gm)].map((m) => [m[0], m[1].replaceAll('\\', ''), m[2], m[3]]);
const apache = (await get("/")).headers.get("server")?.includes("Apache");
if (apache) expect((await get("/no-such-page/")).status === 404, "Unknown pages do not return 404");
if (apache) for (const [, old, to, flag] of rules) {
  const r = await get(`/${old}/`);
  expect(flag === "G" ? r.status === 410 : r.status === 301 && r.headers.get("location") === base + to, `/${old}/ gives ${r.status} ${r.headers.get("location")}`);
}

// Enquiry form: every case here must be refused, so no email is sent
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const good = { name: "Test Person", email: "test@example.com", phone: "+91 98765 43210", people: "2", start: day(10), end: day(20), message: "Test" };
const post = async (data, origin = base) => { const r = await get("/api/enquiry.php", { method: "POST", headers: { origin }, body: new URLSearchParams(data) }); return [r.status, await r.json().catch(() => ({}))]; };
const bad = { name: "", email: "nope", phone: "abc", start: "2020-01-01", people: "5000", end: day(5), message: "x".repeat(3001) };
for (const [field, value] of Object.entries(bad)) { const [status, r] = await post({ ...good, [field]: value }); expect(status === 422 && r.errors?.[field], `The form accepted a bad ${field} (${status})`); }
expect((await post({ ...good, start: "2030-02-31" }))[0] === 422, "The form accepted an impossible date");
expect((await post(good, "https://example.com"))[0] === 403, "The form accepted a post from another website");
expect((await post({ ...good, website: "spam" }))[1].ok === true, "The bot trap did not work");
expect((await get("/api/enquiry.php")).status === 405, "The form address answers GET");
// Captcha: valid fields alone are not enough
const cap = await (await get("/api/captcha.php")).json().catch(() => ({}));
expect(cap.token && cap.image?.startsWith("data:image/svg+xml"), "The captcha did not load");
expect((await post(good))[1].errors?.captcha, "The form accepted an enquiry with no captcha");
expect((await post({ ...good, captcha: "00000", captcha_token: "forged.token" }))[1].errors?.captcha, "The form accepted a forged captcha");
expect((await post({ ...good, message: "<a href=x>buy</a>" }))[1].errors?.message, "The form accepted HTML in the message");

console.log(`${pages.size} pages, ${files.size} files, ${apache ? rules.length : 0} old addresses and 15 form cases checked.`);
console.log(problems.length ? `${problems.length} problems:\n  ${problems.join("\n  ")}` : "No problems found.");
process.exitCode = problems.length ? 1 : 0;

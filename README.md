# Let's Go Himalaya

Repository: https://github.com/Pradeff/lets_go_static

Plain PHP 8.1+, content in JSON files, Tailwind CSS 4. It runs on ordinary cPanel hosting with no Node.js and no database.

It is organised like a Next.js App Router project:

| Next.js | Here |
|---|---|
| `app/tours/[slug]/page.tsx` | `app/tours/[slug]/page.php`, with `$params['slug']` |
| `app/layout.tsx` | `app/layout.php` (the page's HTML arrives as `$children`) |
| `export const metadata = …` | `$metadata = pageMeta([...])` |
| `notFound()` | `notFound()`, which shows `app/not-found.php` with a 404 |
| `app/sitemap.ts`, `robots.ts`, `manifest.ts` | `app/sitemap.xml.php`, `robots.txt.php`, `manifest.webmanifest.php` |
| components | `components/*.php` (functions) |
| `"use client"` components | the same HTML from PHP, plus `assets/app.js` |
| `<Link>` prefetch | speculation rules prerender a page when you point at its link, and view transitions cross-fade between pages |

`index.php` is the router. Filters on the trips page work on the server (`/tours/?destination=nepal`); `app.js` swaps the list in place, so the page does not reload.

## Start
Needs PHP 8.1+ with mbstring. Node.js 20+ only to rebuild the CSS.

    npm install         once
    npm run dev         rebuilds assets/app.css whenever a PHP or JS file changes (leave running)
    npm start           in a second terminal: http://localhost:8000

If you only edit JSON content, you need PHP only: `php -S localhost:8000 index.php`.

## Build and test

    npm run build                               minified assets/app.css. Run it before every upload if classes changed
    npm run check -- http://localhost:8000      checks pages, links, SEO tags and the enquiry form (sends no email)
    npm run images                              download the photos and videos from the old site (once, while it is still online)

Old WordPress addresses and the 404 status for removed pages are only checked on Apache.

## Put it on cPanel
1. `npm run build`.
2. In cPanel, choose PHP 8.1 or later and run AutoSSL for the domain and `www`.
3. Back up WordPress (files and database), then move its files out of `public_html`.
4. Upload to `public_html`: `.htaccess`, `index.php`, and the folders `api`, `app`, `assets`, `components`, `data`, `lib`, `photos`, `videos`. Not needed: `node_modules`, `src`, `scripts`, `package*.json`. (`.htaccess` blocks them anyway.)
5. Create the mailbox `info@letsgohimalaya.com`, or change `MAIL_TO` and `MAIL_FROM` in `api/enquiry.php`. `MAIL_FROM` must be on your own domain. Turn on SPF and DKIM.
6. Send one real enquiry and check that it arrives.
7. Submit `https://www.letsgohimalaya.com/sitemap.xml` in Google Search Console.

The site must sit at the root of a domain or subdomain, not in a subfolder. It needs Apache (or LiteSpeed) with `mod_rewrite`; on nginx, send every address that is not a file to `index.php`.

## Where things are
| To change | Edit |
|---|---|
| Phone, email, address, bank details | `data/site.json` |
| Tours, prices, itineraries | `data/tours.json` |
| Destinations, activities, FAQ, reviews, booking terms | the matching file in `data/` |
| Photos | `data/photos.json`, then `npm run images` |
| Home page text and order | `app/page.php` |
| Menu | `app/layout.php` |
| Colours, fonts, corner sizes | `src/app.css`, then `npm run build` |
| Old address redirects | `.htaccess` |

Content changes show up at once; there is no build step for them.

In a tour, `alt` is the altitude where you sleep and `top` is a high point passed that day. They draw the climb chart. Leave them out if the altitude is not known.
Cards show "Up to … m" only if the tour has a fact called "Highest point".

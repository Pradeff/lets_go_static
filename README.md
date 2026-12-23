# Let's Go Himalaya

Repository: https://github.com/Pradeff/lets_go_static

Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. It builds to plain files, so it runs on ordinary cPanel hosting without Node.js. The enquiry form is the one server part: a small PHP file that sends an email.

## Start
Needs Node.js 20.9 or later.

    npm install
    npm run images     download the photos and videos from the old site (once, while it is still online)
    npm run dev        http://localhost:3000

Until `npm run images` has run, pages show the photos from the old site.
The enquiry form needs PHP, so it does not send under `npm run dev`. Use the preview below.

## Build, preview and test

    npm run build                               writes the site to out/
    npm run preview                             http://localhost:8000 (needs PHP 8.1+ with mbstring)
    npm run check -- http://localhost:8000      in a second terminal: checks pages, links, SEO tags and the form

`check` sends no email. Old WordPress addresses and the 404 page are only checked on Apache.

## Put it on cPanel
1. Run `npm run images` until it says "Nothing failed", then `npm run build`.
2. In cPanel, choose PHP 8.1 or later and run AutoSSL for the domain and `www`.
3. Back up WordPress (files and database), then move its files out of `public_html`.
4. Upload everything **inside** `out/` to `public_html`, including the hidden `.htaccess`.
5. Create the mailbox `info@letsgohimalaya.com`, or change `MAIL_TO` and `MAIL_FROM` in `public/api/enquiry.php` and build again. `MAIL_FROM` must be on your own domain. Turn on SPF and DKIM.
6. Send one real enquiry and check that it arrives.
7. Submit `https://www.letsgohimalaya.com/sitemap.xml` in Google Search Console.

The site must sit at the root of a domain or subdomain, not in a subfolder.
On Vercel or a Node.js server the PHP form and `.htaccess` do not run. Both would need replacing with a route handler and Next.js redirects.

## Where things are
| To change | Edit |
|---|---|
| Phone, email, address, bank details | `src/data/site.json` |
| Tours, prices, itineraries | `src/data/tours.json` |
| Destinations, activities, FAQ, reviews, booking terms | the matching file in `src/data/` |
| Photos | `src/data/photos.json`, then `npm run images` |
| Home page text and order | `src/app/page.tsx` |
| Colours, fonts, corner sizes | `src/app/globals.css` |
| Old address redirects | `public/.htaccess` |

Build again after every change.

In a tour, `alt` is the altitude where you sleep and `top` is a high point passed that day. They draw the climb chart. Leave them out if the altitude is not known.
Cards show "Up to … m" only if the tour has a fact called "Highest point".

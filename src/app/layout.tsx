import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BrandIcon } from "@/components/brand-icons";
import { Footer } from "@/components/footer";
import { BackToTop } from "@/components/back-to-top";
import { Header, type MenuItem } from "@/components/header";
import { Photo } from "@/components/photo";
import { adventurePath, adventures, destinations, site, tel, tourTypes, tours, whatsappLink } from "@/lib/content";
import { photo, photoUrl } from "@/lib/photos";
import { JsonLd } from "@/lib/seo";
import "./globals.css";

const heading = localFont({ src: "../fonts/red-hat-display-latin-wght-normal.woff2", weight: "300 900", variable: "--font-heading" });
const text = localFont({ src: "../fonts/red-hat-text-latin-wght-normal.woff2", weight: "300 700", variable: "--font-text" });

export const viewport: Viewport = { themeColor: "#0a2331" };
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `Sikkim, Darjeeling, Nepal and Bhutan Tours and Treks | ${site.name}`, template: `%s | ${site.name}` },
  description: `${site.company}: government-registered treks, tours and adventure trips in Sikkim, Darjeeling, Nepal and Bhutan from Gangtok.`,
  applicationName: site.name,
  category: "travel",
  icons: { icon: photo("logo").src, apple: photo("logo").src },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  formatDetection: { telephone: false, email: false, address: false },
};

const listed = tours.filter((t) => !t.canonical);
const tourLinks = (keep: (t: (typeof tours)[number]) => boolean) => listed.filter(keep).map((t) => ({ label: t.title, href: `/tours/${t.slug}/` }));
const menu: MenuItem[] = [
  { label: "Destinations", items: [...destinations.map((d) => ({ label: d.title, href: `/destinations/${d.slug}/`, items: tourLinks((t) => t.dest[0] === d.slug) })), { label: "All destinations", href: "/destinations/" }] },
  { label: "Trips", mega: true, items: [
    ...["trekking", "tours", "culture-tours"].map((slug) => ({ label: tourTypes.find((t) => t.slug === slug)!.name, href: `/tours/type/${slug}/`, items: tourLinks((t) => t.types.includes(slug)) })),
    { label: "More ways to travel", href: "/tours/", items: [{ label: "All trips", href: "/tours/" }, { label: "One-day private tour", href: "/private-day-tour/" }, ...tourTypes.filter((t) => ["camping", "adventure"].includes(t.slug)).map((t) => ({ label: t.name, href: `/tours/type/${t.slug}/` }))] },
  ] },
  { label: "Activities", items: [...adventures.map((a) => ({ label: a.title, href: adventurePath(a.slug) })), { label: "All activities", href: "/activities/" }] },
  { label: "Gallery", href: "/gallery/" },
  { label: "About us", href: "/about-us/" },
  { label: "Contact", href: "/contact/" },
];

const company = {
  "@type": "TravelAgency", "@id": `${site.url}/#company`, name: site.company, alternateName: site.name, url: `${site.url}/`, logo: photoUrl("logo"), image: photoUrl("kanchenjunga"),
  email: site.email, telephone: site.phones.map((p) => p.tel), identifier: site.registration, areaServed: destinations.map((d) => d.title),
  address: { "@type": "PostalAddress", streetAddress: "Below Titanic Park, NH 10", addressLocality: "Gangtok", addressRegion: "Sikkim", addressCountry: "IN" },
  sameAs: [site.facebook, site.instagram, site.tripadvisor],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${heading.variable} ${text.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-6 focus:py-3">Skip to content</a>
        <Header logo={<Photo name="logo" sizes="40px" alt="" priority className="size-10 rounded-full bg-transparent" />} name={site.name} company={site.company} phone={{ show: site.phones[0].show, href: tel(site.phones[0]) }} items={menu} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer />
        <a href={whatsappLink()} target="_blank" rel="noopener" aria-label="Message us on WhatsApp" className="fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-full bg-[#0f7a40] text-white shadow-lg hover:bg-[#0b6033]"><BrandIcon name="whatsapp" className="size-6" /></a>
        <BackToTop />
        <JsonLd data={company} />
        <JsonLd data={{ "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, alternateName: site.company, url: `${site.url}/`, inLanguage: "en-IN", publisher: { "@id": `${site.url}/#company` } }} />
      </body>
    </html>
  );
}

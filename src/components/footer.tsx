import Link from "next/link";
import { destinations, site, whatsappLink } from "@/lib/content";
import { BrandIcon } from "./brand-icons";
import { ContactList } from "./contact-list";
import { Photo } from "./photo";

const links = [
  { title: "Trips", items: [...destinations.map((d) => ({ label: d.title, href: `/destinations/${d.slug}/` })), { label: "All trips", href: "/tours/" }, { label: "One-day private tour", href: "/private-day-tour/" }] },
  { title: "Information", items: [{ label: "About us", href: "/about-us/" }, { label: "Activities", href: "/activities/" }, { label: "Photo gallery", href: "/gallery/" }, { label: "Questions and answers", href: "/faq/" }, { label: "How to pay", href: "/how-to-pay/" }, { label: "Booking terms", href: "/booking-terms/" }, { label: "Privacy", href: "/privacy-policy/" }] },
];

export function Footer() {
  return (
    <footer className="p-1.5 sm:p-3">
      <div className="overflow-hidden rounded-panel bg-lake-950 text-lake-100">
        <div className="relative isolate">
          <Photo name="dzongri-view" sizes="100vw" alt="" className="absolute inset-0 -z-10 size-full" />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-lake-950/55 to-lake-950" />
          <div className="wrap flex flex-wrap items-end justify-between gap-8 pt-14 pb-10 lg:pt-20">
            <div><h2 className="max-w-[16ch] text-white">Tell us your dates and we will plan the trip</h2><p className="mt-3">Send your group size too, and we will reply with a price.</p></div>
            <div className="flex flex-wrap gap-3"><Link href="/contact/" className="btn-light">Send an enquiry</Link><a href={whatsappLink()} target="_blank" rel="noopener" className="btn border border-white/60 text-white hover:bg-white/15"><BrandIcon name="whatsapp" />WhatsApp us</a></div>
          </div>
        </div>
        <div className="wrap grid gap-8 border-t border-white/15 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div className="sm:max-lg:col-span-2">
            <div className="flex items-center gap-3"><Photo name="logo" sizes="64px" alt="" className="size-16 rounded-full bg-transparent" /><p className="font-display text-xl font-extrabold text-white">{site.company}</p></div>
            <p className="mt-4 max-w-sm">A locally owned travel company in Gangtok, registered with Sikkim Tourism (No. {site.registration}) and a member of the Travel Agents Association of Sikkim.</p>
            <ul className="mt-5 flex gap-2">
              {(["facebook", "instagram"] as const).map((n) => <li key={n}><a href={site[n]} target="_blank" rel="noopener" aria-label={n === "facebook" ? "Facebook" : "Instagram"} className="grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"><BrandIcon name={n} /></a></li>)}
            </ul>
          </div>
          {links.map((g) => <div key={g.title}><h3 className="text-white">{g.title}</h3><ul className="mt-3">{g.items.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1.5 hover:text-white hover:underline">{l.label}</Link></li>)}</ul></div>)}
          <div className="sm:max-lg:col-span-2"><h3 className="mb-3 text-white">Contact</h3><ContactList /></div>
        </div>
        <p className="wrap border-t border-white/15 py-6 pr-24 text-sm">© {new Date().getFullYear()} {site.name}. Website by <a href="https://sitsolution.co.in/" target="_blank" rel="noopener" className="underline">SIT Solution</a>.</p>
      </div>
    </footer>
  );
}

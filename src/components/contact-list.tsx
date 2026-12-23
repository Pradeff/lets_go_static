import { Mail, MapPin, Phone } from "lucide-react";
import { site, tel, whatsappLink } from "@/lib/content";
import { BrandIcon } from "./brand-icons";

export function ContactList() {
  const row = "flex gap-3 [&>svg]:mt-1 [&>svg]:size-5 [&>svg]:shrink-0 [&_a]:font-semibold [&_a]:underline-offset-4 hover:[&_a]:underline";
  return (
    <ul className="grid gap-3">
      <li className={row}><MapPin aria-hidden /><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.company}, ${site.address}`)}`} target="_blank" rel="noopener">{site.address}</a></li>
      {site.phones.map((p) => <li key={p.tel} className={row}><Phone aria-hidden /><span><a href={tel(p)}>{p.show}</a> {p.label}</span></li>)}
      <li className={row}><BrandIcon name="whatsapp" /><span><a href={whatsappLink()} target="_blank" rel="noopener">{site.whatsapp.show}</a> WhatsApp</span></li>
      <li className={row}><Mail aria-hidden /><span><a href={`mailto:${site.email}`}>{site.email}</a><br /><a href={`mailto:${site.emailAlt}`}>{site.emailAlt}</a></span></li>
    </ul>
  );
}

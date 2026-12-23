import { adventures, site, tours, whatsappLink } from "@/lib/content";
import { EnquiryForm } from "./enquiry-form";

const trips = [...tours.map((t) => t.title), "One-day private tour", ...adventures.map((a) => a.title)];

/** The enquiry form with this site's contact details filled in. Without `trip` the visitor chooses one. */
export const Enquiry = ({ trip, compact }: { trip?: string; compact?: boolean }) => <EnquiryForm trip={trip} trips={trip ? undefined : trips} compact={compact} whatsapp={whatsappLink(trip)} email={site.email} />;

export function EnquirySection({ trip }: { trip: string }) {
  return <section id="enquiry" className="wrap section"><div className="mx-auto max-w-4xl rounded-panel bg-lake-50 p-5 sm:p-10"><h2 className="mb-7">Enquire about {trip}</h2><Enquiry trip={trip} /></div></section>;
}

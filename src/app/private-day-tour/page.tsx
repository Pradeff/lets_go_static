import { EnquirySection } from "@/components/enquiry-panel";
import { PageHero } from "@/components/page-hero";
import { Photo } from "@/components/photo";
import stops from "@/data/private-day.json";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "One-Day Private Tour: Tsomgo Lake and Nathula", description: "A private day trip from Gangtok to Ganesh Tok, Tsomgo Lake, Baba Mandir and Nathula Pass. Leaves daily between 7:30 and 8 am.", path: "/private-day-tour/", image: "gallery-8" });

export default function PrivateDay() {
  return (
    <>
      <PageHero title="One-day private tour from Gangtok" intro="Ganesh Tok, Tsomgo Lake, Baba Mandir and Nathula Pass. Leaves daily between 7:30 and 8 am and returns in the evening." photo="gallery-8" crumbs={[{ label: "Trips", href: "/tours/" }, { label: "One-day private tour" }]} path="/private-day-tour/" />
      <div className="wrap grid gap-x-8 gap-y-12 pt-14 md:grid-cols-2 lg:pt-20">
        {stops.map((s) => <article key={s.title}><Photo name={s.photo} sizes="(min-width: 768px) 600px, 100vw" className="aspect-[3/2] w-full rounded-card" /><h2 className="mt-5 text-2xl sm:text-2xl">{s.title}</h2><p className="mt-1 font-semibold text-rhodo-600">{s.note}</p><p className="mt-2">{s.text}</p></article>)}
      </div>
      <EnquirySection trip="One-day private tour" />
    </>
  );
}

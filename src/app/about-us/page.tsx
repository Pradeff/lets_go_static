import { Check } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Photo } from "@/components/photo";
import { Reviews } from "@/components/reviews";
import { site } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "About Lord Tours and Travels, Gangtok", description: "A locally owned travel company in Gangtok, registered with Sikkim Tourism and a member of TAAS, with experienced local guides.", path: "/about-us/", image: "about" });
const services = ["Treks in Sikkim, Darjeeling and Nepal", "Leisure, inbound and escorted group tours", "Customised holidays", "Corporate travel", "Bike tours and jeep safaris", "River rafting, paragliding and mountain biking", "Yak riding and rock climbing", "Bird watching"];

export default function About() {
  return (
    <>
      <PageHero title="About Lord Tours and Travels" intro="A passionate team from Gangtok with one aim: to give you the best of the Himalaya, and an adventure." photo="gallery-3" crumbs={[{ label: "About us" }]} path="/about-us/" />
      <div className="wrap section grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2>Treks and tours from Gangtok</h2>
          <p className="mt-4">Lord Tours and Travels, also known as Let’s Go Himalaya, is a travel company approved by Sikkim Tourism. We are locally owned, and our guides are trained, experienced and speak good English.</p>
          <p className="mt-4">On our treks you travel with guides, cooks and camp helpers who know the routes. We want to give each traveller personal service, and nothing pleases us more than hearing that a trip went better than you expected.</p>
          <h2 className="mt-12">What we arrange</h2>
          <ul className="mt-4 grid gap-2">{services.map((s) => <li key={s} className="flex gap-2.5"><Check aria-hidden className="mt-1 size-5 shrink-0 text-rhodo-600" />{s}</li>)}</ul>
        </div>
        <div className="grid content-start gap-4">
          <Photo name="tshoka-camp" sizes="(min-width: 1024px) 600px, 100vw" className="aspect-[16/10] w-full rounded-panel" />
          <div className="grid grid-cols-2 gap-4"><Photo name="gallery-2" sizes="300px" className="aspect-square w-full rounded-card" /><Photo name="mainam-4" sizes="300px" className="aspect-square w-full rounded-card" /></div>
          <div className="rounded-card bg-lake-50 p-6"><h3>Registration and membership</h3><p className="mt-2">Registered and recognised by the Government of Sikkim’s tourism department, No. {site.registration}. Member of the Travel Agents Association of Sikkim (TAAS).</p><div className="mt-4 flex gap-4"><Photo name="badge-tourism" sizes="64px" className="size-16 bg-transparent object-contain" /><Photo name="badge-taas" sizes="64px" className="size-16 bg-transparent object-contain" /></div></div>
        </div>
      </div>
      <div className="border-t border-lake-100"><Reviews /></div>
    </>
  );
}

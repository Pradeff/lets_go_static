import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Carousel } from "@/components/carousel";
import { Faqs } from "@/components/faqs";
import { Gallery } from "@/components/gallery";
import { galleryItems } from "@/components/gallery-items";
import { Hero, type Slide } from "@/components/hero";
import { Photo } from "@/components/photo";
import { Reviews } from "@/components/reviews";
import { SectionHead } from "@/components/section-head";
import { TourCard } from "@/components/tour-card";
import { TrekCompare } from "@/components/trek-compare";
import { TripFinder } from "@/components/trip-finder";
import { adventurePath, adventures, daysLabel, destinations, elevationPoints, site, toCard, tourTypes, tours } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Sikkim, Darjeeling, Nepal and Bhutan Tours and Treks", description: "Lord Tours and Travels is a government-registered company in Gangtok running treks, tours and bird watching in Sikkim, Darjeeling, Nepal and Bhutan.", path: "/" });

const heroCopy: Record<string, { photo: string; heading: string; text: string; caption: string }> = {
  sikkim: { photo: "kanchenjunga", heading: "Sikkim with people who live here", text: "Treks and tours across the Eastern Himalaya, planned and guided from Gangtok.", caption: "Mt. Kanchenjunga, 8,586 m" },
  darjeeling: { photo: "toy-train", heading: "Darjeeling by steam train", text: "Tea gardens, sunrise at Tiger Hill and the ridge walk to Sandakphu.", caption: "Darjeeling Himalayan Railway at Batasia Loop" },
  nepal: { photo: "sanctuary", heading: "Nepal on foot, to Everest Base Camp", text: "Everest, Annapurna, Langtang and Upper Mustang, starting from Kathmandu.", caption: "Machhapuchhre from the Annapurna Sanctuary trail" },
  bhutan: { photo: "bhutan", heading: "Bhutan, dzong by dzong", text: "Paro, Thimphu, Punakha and the valley where black-necked cranes spend the winter.", caption: "Punakha Dzong" },
};
const slides: Slide[] = destinations.map((d, i) => {
  const { photo, ...copy } = heroCopy[d.slug];
  return { slug: d.slug, title: d.title, ...copy, trips: tours.filter((t) => t.dest.includes(d.slug)).length, photo: <Photo name={photo} sizes="100vw" alt="" priority={i === 0} className="size-full" />, thumb: <Photo name={photo} sizes="160px" alt="" className="absolute inset-0 size-full" /> };
});
const treks = ["goecha-la-trek", "mount-everest-trek", "annapurna-round-trek", "upper-mustang-trek", "sandakphu-phalut-trek"].map((slug) => tours.find((t) => t.slug === slug)!).map((t) => ({ slug: t.slug, title: t.title, days: daysLabel(t), points: elevationPoints(t.itinerary) }));
const styles = [
  ...tourTypes.slice(0, 3).map((t) => ({ title: t.name, text: t.intro, image: t.image, href: `/tours/type/${t.slug}/`, count: `${tours.filter((x) => x.types.includes(t.slug)).length} trips` })),
  { title: "Activities", text: "Rafting, paragliding, biking, birding and a peak expedition.", image: "rafting", href: "/activities/", count: `${adventures.length} activities` },
];
const featured = [...tours.filter((t) => t.featured), ...tours.filter((t) => ["goecha-la-trek", "mount-everest-trek", "gangtok-silkroute"].includes(t.slug))];

export default function Home() {
  return (
    <>
      <Hero slides={slides}><TripFinder /></Hero>

      <div className="section">
        <Carousel label="Featured trips" heading={<><h2>Featured trips</h2><p className="mt-2"><Link href="/tours/" className="link">See all {tours.length} trips</Link></p></>}>
          {featured.map((t) => <li key={t.slug} className="flex w-[82vw] max-w-88"><TourCard tour={toCard(t)} /></li>)}
        </Carousel>
      </div>

      <section className="wrap pb-14 lg:pb-20">
        <SectionHead title="How do you like to travel?" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:grid-rows-[15rem_15rem]">
          {styles.map((s, i) => (
            <li key={s.href} className={i === 0 ? "lg:row-span-2" : i === 3 ? "lg:col-span-2" : ""}>
              <Link href={s.href} className="group relative isolate flex h-60 flex-col justify-end overflow-hidden rounded-card p-6 text-white lg:h-full">
                <Photo name={s.image} sizes="(min-width: 1024px) 600px, (min-width: 640px) 50vw, 100vw" alt="" className="absolute inset-0 -z-10 size-full transition-transform duration-500 group-hover:scale-[1.04]" />
                <span className="absolute inset-0 -z-10 bg-linear-to-t from-lake-950/90 via-lake-950/30 to-transparent" />
                <span className="font-display text-2xl font-extrabold">{s.title}</span><span className="mt-1">{s.text}</span><span className="mt-1 font-semibold text-sun">{s.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-2 sm:px-4"><div className="rounded-panel bg-lake-950 py-14 lg:py-20"><div className="wrap"><TrekCompare treks={treks} /></div></div></section>

      <section className="wrap section">
        <SectionHead title="Only have a day in Gangtok?" />
        <div className="grid gap-4 lg:grid-cols-2">
          {[{ href: "/private-day-tour/", title: "Tsomgo Lake and Nathula", text: "A private day tour that leaves every morning between 7:30 and 8 am. Baba Mandir and Nathula are open to Indian nationals only.", image: "gallery-8", note: "Price on request" },
            { href: "/tours/day-trek-in-gangtok/", title: "Tinjurey forest trek", text: "Walk to a watchtower at 2,433 m in the Fambong Lho sanctuary, with a Nepali lunch.", image: "tinjurey", note: "From ₹3,000 per person" }].map((d) => (
            <Link key={d.href} href={d.href} className="group grid overflow-hidden rounded-card bg-lake-50 sm:grid-cols-2">
              <Photo name={d.image} sizes="(min-width: 1024px) 320px, 100vw" alt="" className="h-52 w-full sm:h-full sm:min-h-72" />
              <span className="flex flex-col p-6"><span className="font-display text-2xl leading-tight font-extrabold group-hover:text-rhodo-600">{d.title}</span><span className="mt-2">{d.text}</span><span className="mt-auto flex items-center justify-between pt-5 font-bold">{d.note}<ArrowRight aria-hidden /></span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative pr-10 pb-12"><Photo name="gallery-3" sizes="(min-width: 1024px) 560px, 90vw" className="aspect-[4/3] w-full rounded-panel" /><Photo name="gallery-2" sizes="240px" className="absolute right-0 bottom-0 aspect-square w-2/5 rounded-card border-8 border-white" /></div>
        <div>
          <h2>A Gangtok company, run by local people</h2>
          <p className="mt-4">Our trained, experienced guides speak good English and lead treks, tours and bird watching trips in India, Nepal and Bhutan, with care for the places we visit.</p>
          <p className="mt-4">We are registered with the Government of Sikkim’s tourism department, No. {site.registration}, and are a member of the Travel Agents Association of Sikkim (TAAS).</p>
          <div className="mt-6 flex flex-wrap items-center gap-4"><Link href="/about-us/" className="btn-primary">About us</Link><Photo name="badge-tourism" sizes="64px" className="size-16 bg-transparent object-contain" /><Photo name="badge-taas" sizes="64px" className="size-16 bg-transparent object-contain" /></div>
        </div>
      </section>

      <Reviews />

      <section className="wrap pb-14 lg:pb-20">
        <SectionHead title="From our treks and tours" href="/gallery/" linkText="Open the gallery" />
        <Gallery mosaic items={galleryItems(["gallery-7", "gallery-20", "gallery-12", "gallery-13", "gallery-14"], "(min-width: 1024px) 600px, 50vw")} />
      </section>

      <section className="bg-lake-50"><div className="wrap section grid gap-8 lg:grid-cols-[20rem_1fr] lg:gap-16"><div><h2>Before you book</h2><Link href="/faq/" className="link mt-4 inline-block">All questions and answers</Link></div><Faqs limit={5} /></div></section>

      <section className="wrap section pb-10">
        <h2 className="mb-6 text-2xl sm:text-2xl">Find a trip by name</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((d) => <div key={d.slug}><h3><Link href={`/destinations/${d.slug}/`} className="hover:text-rhodo-600">{d.title}</Link></h3><ul className="mt-2">{tours.filter((t) => t.dest[0] === d.slug).map((t) => <li key={t.slug}><Link href={`/tours/${t.slug}/`} className="inline-block py-1 text-stone hover:text-lake-950 hover:underline">{t.title}</Link></li>)}</ul></div>)}
        </div>
        <p className="mt-8 text-stone">Activities: {adventures.map((a, i) => <span key={a.slug}>{i > 0 && ", "}<Link href={adventurePath(a.slug)} className="underline underline-offset-4 hover:text-lake-950">{a.title}</Link></span>)}</p>
      </section>
    </>
  );
}

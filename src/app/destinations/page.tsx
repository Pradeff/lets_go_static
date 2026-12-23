import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { Photo } from "@/components/photo";
import { destinations, tours } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Destinations: Sikkim, Darjeeling, Nepal, Bhutan", description: "Choose where to go: Sikkim, Darjeeling, Nepal or Bhutan. See the places, activities and tours in each.", path: "/destinations/", image: "sikkim" });

export default function Destinations() {
  return (
    <>
      <PageHero title="Destinations" intro="Four regions of the Himalaya, all within reach of Gangtok." crumbs={[{ label: "Destinations" }]} path="/destinations/" />
      <div className="wrap section grid gap-14">
        {destinations.map((d, i) => (
          <article key={d.slug} className="grid items-center gap-7 lg:grid-cols-2 lg:gap-14">
            <Photo name={d.image} sizes="(min-width: 1024px) 600px, 100vw" className={`aspect-[16/10] w-full rounded-panel ${i % 2 ? "lg:order-last" : ""}`} />
            <div><h2>{d.title}</h2><p className="mt-3 text-lg font-semibold">{d.summary}</p><p className="mt-3">{d.text[1]}</p><Link href={`/destinations/${d.slug}/`} className="btn-primary mt-6">See {tours.filter((t) => t.dest.includes(d.slug)).length} {d.title} trips</Link></div>
          </article>
        ))}
      </div>
    </>
  );
}

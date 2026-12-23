import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { Photo } from "@/components/photo";
import { adventurePath, adventures } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Adventure Activities in Sikkim and Darjeeling", description: "River rafting on the Teesta, paragliding, bird watching, mountain biking and a 6,010 m peak expedition.", path: "/activities/", image: "rafting" });

export default function Adventures() {
  return (
    <>
      <PageHero title="Activities" intro="Add a day on the river, in the air or on a bike to your trip, or join a full expedition." crumbs={[{ label: "Activities" }]} path="/activities/" />
      <section className="wrap section">
        <h2 className="mb-8">Choose an activity</h2>
        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-6">
          {adventures.map((a, i) => <li key={a.slug} className={`group relative ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}><div className="aspect-[16/9] overflow-hidden rounded-card"><Photo name={a.image} sizes="(min-width: 640px) 50vw, 100vw" alt="" className="size-full transition-transform duration-500 group-hover:scale-[1.04]" /></div><h3 className="mt-4"><Link href={adventurePath(a.slug)} className="after:absolute after:inset-0 group-hover:text-rhodo-600">{a.title}</Link></h3><p className="mt-1">{a.summary}</p></li>)}
        </ul>
        <p className="mt-12 rounded-card bg-lake-50 p-6">We also arrange yak riding, rock climbing, bike tours and jeep safaris. <Link href="/contact/" className="link">Ask us</Link> what is possible on your dates.</p>
      </section>
    </>
  );
}

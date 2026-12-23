import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { TourCard } from "@/components/tour-card";
import { type LinkItem, destinations, toCard, tours } from "@/lib/content";
import { photoUrl } from "@/lib/photos";
import { JsonLd, absolute, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => destinations.map(({ slug }) => ({ slug }));
const find = async (params: Props["params"]) => { const { slug } = await params; return destinations.find((d) => d.slug === slug)!; };

export async function generateMetadata({ params }: Props) {
  const d = await find(params);
  return pageMeta({ title: d.seoTitle, description: `${d.summary} See our tours, places to visit and travel information.`, path: `/destinations/${d.slug}/`, image: d.image });
}

const Links = ({ title, items }: { title: string; items: LinkItem[] }) => (
  <div><h3>{title}</h3><ul className="mt-2 divide-y divide-lake-200 border-y border-lake-200">{items.map((l) => <li key={l.label}><Link href={l.href} className="flex items-center justify-between gap-4 py-3 font-semibold hover:text-rhodo-600">{l.label}<ArrowRight aria-hidden className="size-4 shrink-0" /></Link></li>)}</ul></div>
);

export default async function DestinationPage({ params }: Props) {
  const d = await find(params);
  const found = tours.filter((t) => t.dest.includes(d.slug)).sort((a, b) => a.days - b.days);
  return (
    <>
      <JsonLd data={{ "@type": "TouristDestination", name: d.title, description: d.text[0], url: absolute(`/destinations/${d.slug}/`), image: photoUrl(d.image) }} />
      <PageHero title={d.title} intro={d.summary} photo={d.image} path={`/destinations/${d.slug}/`} crumbs={[{ label: "Destinations", href: "/destinations/" }, { label: d.title }]} />
      <section className="wrap section"><h2 className="mb-8">{found.length} trips in {d.title}</h2><div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{found.map((t) => <TourCard key={t.slug} tour={toCard(t)} />)}</div></section>
      <section className="bg-lake-50"><div className="wrap section grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-20">
        <div><h2 className="mb-4">About {d.title}</h2>{d.text.map((p) => <p key={p} className="mb-4 max-w-[65ch]">{p}</p>)}{d.best && <><h3 className="mt-7 mb-2">Best time to visit</h3><p className="max-w-[65ch]">{d.best}</p></>}<h3 className="mt-7 mb-2">Travel information</h3><p className="max-w-[65ch]">{d.info}</p></div>
        <div className="space-y-9"><Links title="Places to visit" items={d.places} />{d.activities.length > 0 && <Links title="Activities" items={d.activities} />}</div>
      </div></section>
    </>
  );
}

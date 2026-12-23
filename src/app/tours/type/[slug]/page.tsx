import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { TourCard } from "@/components/tour-card";
import { toCard, tourTypes, tours } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => tourTypes.map(({ slug }) => ({ slug }));
const find = async (params: Props["params"]) => { const { slug } = await params; return tourTypes.find((t) => t.slug === slug)!; };

export async function generateMetadata({ params }: Props) {
  const t = await find(params);
  return pageMeta({ title: t.heading, description: `${t.intro} See every trip with its itinerary and length.`, path: `/tours/type/${t.slug}/`, image: t.image });
}

export default async function TourType({ params }: Props) {
  const t = await find(params);
  const found = tours.filter((x) => x.types.includes(t.slug)).sort((a, b) => a.days - b.days);
  return (
    <>
      <PageHero title={t.heading} intro={t.intro} photo={t.image} path={`/tours/type/${t.slug}/`} crumbs={[{ label: "Trips", href: "/tours/" }, { label: t.name }]} />
      <section className="wrap section"><h2 className="mb-8">{found.length} {found.length === 1 ? "trip" : "trips"}</h2><div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{found.map((x, i) => <TourCard key={x.slug} tour={toCard(x)} priority={!i} />)}</div><p className="mt-12"><Link href="/tours/" className="link">See all {tours.length} trips</Link></p></section>
    </>
  );
}

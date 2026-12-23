import { Elevation } from "@/components/elevation";
import { EnquirySection } from "@/components/enquiry-panel";
import { Itinerary } from "@/components/itinerary";
import { PageHero } from "@/components/page-hero";
import { TourCard } from "@/components/tour-card";
import { adventurePath, adventures, elevationPoints, toCard, tours } from "@/lib/content";
import { photoUrl } from "@/lib/photos";
import { JsonLd, absolute, companyRef, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => adventures.map(({ slug }) => ({ slug }));
const find = async (params: Props["params"]) => { const { slug } = await params; return adventures.find((a) => a.slug === slug)!; };

export async function generateMetadata({ params }: Props) {
  const a = await find(params);
  return pageMeta({ title: a.title, description: a.summary, path: adventurePath(a.slug), image: a.image });
}

export default async function AdventurePage({ params }: Props) {
  const a = await find(params);
  const path = adventurePath(a.slug);
  const points = elevationPoints(a.itinerary);
  const related = tours.find((t) => t.slug === a.related);
  return (
    <>
      <JsonLd data={{ "@type": "Service", name: a.title, description: a.summary, url: absolute(path), image: photoUrl(a.image), provider: companyRef }} />
      <PageHero title={a.title} intro={a.summary} photo={a.image} path={path} crumbs={[{ label: "Activities", href: "/activities/" }, { label: a.title }]} />
      <div className="wrap max-w-4xl space-y-12 pt-14">
        <div className="space-y-4 text-lg">{a.text.map((p) => <p key={p}>{p}</p>)}</div>
        {a.facts && <dl className="grid gap-3 sm:grid-cols-3">{a.facts.map((f) => <div key={f.label} className="rounded-card bg-lake-50 p-5"><dt className="text-stone">{f.label}</dt><dd className="font-bold">{f.value}</dd></div>)}</dl>}
        {a.sections?.map((s) => <section key={s.title}><h2 className="mb-3">{s.title}</h2>{s.text.map((p) => <p key={p}>{p}</p>)}</section>)}
        {a.table && <section><h2 className="mb-5">{a.table.caption}</h2><div className="overflow-x-auto rounded-card border border-lake-100"><table className="w-full text-left"><thead className="bg-lake-50"><tr>{a.table.head.map((h) => <th key={h} scope="col" className="px-5 py-3">{h}</th>)}</tr></thead><tbody>{a.table.rows.map((r) => <tr key={r[0]} className="border-t border-lake-100">{r.map((c) => <td key={c} className="px-5 py-3">{c}</td>)}</tr>)}</tbody></table></div></section>}
        {points.length > 0 && <section><h2 className="mb-5">How high you go</h2><Elevation points={points} /></section>}
        {a.itinerary && <section><h2 className="mb-7">Day by day</h2><Itinerary days={a.itinerary} /></section>}
        {a.species && <section><h2 className="mb-5">Birds seen at each place</h2><div className="divide-y divide-lake-200 border-y border-lake-200">{a.species.map((s, i) => <details key={s.place} open={!i}><summary className="py-4 text-lg font-semibold">{s.place} <span className="text-base font-normal text-stone">{s.birds.length} species</span></summary>{s.note && <p className="mb-3">{s.note}</p>}<ul className="mb-6 columns-2 gap-8 pl-5 [&>li]:list-disc sm:columns-3">{s.birds.map((b) => <li key={b}>{b}</li>)}</ul></details>)}</div></section>}
        {related && <section><h2 className="mb-6">Birding tour</h2><TourCard tour={toCard(related)} className="max-w-96" /></section>}
      </div>
      <EnquirySection trip={a.title} />
    </>
  );
}

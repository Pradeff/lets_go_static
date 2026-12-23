import { CalendarDays, Check, MapPin } from "lucide-react";
import { Elevation } from "@/components/elevation";
import { BrandIcon } from "@/components/brand-icons";
import { EnquirySection } from "@/components/enquiry-panel";
import { Gallery } from "@/components/gallery";
import { galleryItems } from "@/components/gallery-items";
import { Itinerary } from "@/components/itinerary";
import { PageHero } from "@/components/page-hero";
import { SectionHead } from "@/components/section-head";
import { TourCard } from "@/components/tour-card";
import { daysLabel, destinationTitle, elevationPoints, rupees, toCard, tours, whatsappLink } from "@/lib/content";
import { photo, photoUrl, videoUrl } from "@/lib/photos";
import { JsonLd, absolute, companyRef, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => tours.map(({ slug }) => ({ slug }));
const find = async (params: Props["params"]) => { const { slug } = await params; return tours.find((t) => t.slug === slug)!; };

export async function generateMetadata({ params }: Props) {
  const t = await find(params);
  return pageMeta({ title: `${t.title} (${daysLabel(t)})`, description: t.summary, path: `/tours/${t.slug}/`, image: t.image, canonical: `/tours/${t.canonical ?? t.slug}/` });
}

export default async function TourPage({ params }: Props) {
  const t = await find(params);
  const points = elevationPoints(t.itinerary);
  const place = toCard(t).place;
  const related = tours.filter((x) => x.slug !== t.slug && !x.canonical && x.slug !== t.canonical && x.dest.some((d) => t.dest.includes(d))).sort((a, b) => Math.abs(a.days - t.days) - Math.abs(b.days - t.days)).slice(0, 3);
  const ticks = (items: string[]) => <ul className="mt-3 grid gap-2">{items.map((x) => <li key={x} className="flex gap-2.5"><Check aria-hidden className="mt-1 size-5 shrink-0 text-rhodo-600" />{x}</li>)}</ul>;
  const sections = [["overview", "Overview", true], ["elevation", "Elevation", points.length], ["itinerary", t.itineraryTitle ? "Routes" : "Itinerary", t.itinerary.length], ["info", "Good to know", t.included || t.permits || t.notes], ["photos", "Photos", t.photos], ["enquiry", "Enquire", true]].filter((s) => s[2]) as [string, string, unknown][];
  return (
    <>
      <JsonLd data={{
        "@type": "TouristTrip", name: t.title, description: t.summary, url: absolute(`/tours/${t.slug}/`), image: photoUrl(t.image), provider: companyRef,
        ...(t.itinerary.length && !t.step && { itinerary: { "@type": "ItemList", numberOfItems: t.itinerary.length, itemListElement: t.itinerary.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.title })) } }),
        ...(t.prices && { offers: { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: Math.min(...t.prices.map((p) => p.amount)), highPrice: Math.max(...t.prices.map((p) => p.amount)) } }),
      }} />
      <PageHero title={t.title} intro={t.summary} photo={t.image} path={`/tours/${t.slug}/`} crumbs={[{ label: "Trips", href: "/tours/" }, { label: destinationTitle(t.dest[0]), href: `/destinations/${t.dest[0]}/` }, { label: t.title }]}>
        <ul className="mt-6 flex flex-wrap gap-2 font-semibold [&>li]:flex [&>li]:items-center [&>li]:gap-2 [&>li]:rounded-full [&>li]:bg-white [&>li]:px-4 [&>li]:py-1.5 [&>li]:text-lake-950 [&_svg]:size-4 [&_svg]:text-rhodo-600"><li><CalendarDays aria-hidden />{daysLabel(t)}</li><li><MapPin aria-hidden />{place}</li></ul>
      </PageHero>
      <nav aria-label="On this page" className="wrap pt-3"><ul className="no-scrollbar flex gap-1 overflow-x-auto border-b border-lake-100 p-1">{sections.map(([id, label]) => <li key={id}><a href={`#${id}`} className="flex min-h-11 items-center rounded-full px-4 font-semibold whitespace-nowrap text-stone hover:bg-lake-50 hover:text-lake-950">{label}</a></li>)}</ul></nav>
      <div className="wrap grid gap-12 pt-10 lg:grid-cols-[1fr_21rem] lg:gap-16">
        <div className="min-w-0 space-y-14">
          <section id="overview"><h2 className="mb-4">Overview</h2>{t.overview.map((p) => <p key={p} className="mb-4 max-w-[65ch]">{p}</p>)}{t.highlights && <><h3 className="mt-6">Highlights</h3>{ticks(t.highlights)}</>}</section>
          {points.length > 0 && <section id="elevation"><h2 className="mb-5">How high you go</h2><Elevation points={points} /></section>}
          {t.itinerary.length > 0 && <section id="itinerary"><h2 className="mb-7">{t.itineraryTitle ?? "Day by day"}</h2><Itinerary days={t.itinerary} step={t.step} /></section>}
          {(t.included || t.permits || t.notes) && (
            <section id="info"><h2 className="mb-4">Good to know</h2>
              {t.included && <><h3>Included</h3>{ticks(t.included)}</>}
              {t.permits && <><h3 className="mt-6">Papers for your permit</h3><dl className="mt-3 grid gap-3 sm:grid-cols-2">{t.permits.map((p) => <div key={p.label} className="rounded-card bg-lake-50 p-5"><dt className="font-bold">{p.label}</dt><dd className="mt-1">{p.value}</dd></div>)}</dl></>}
              {t.notes && <ul className="mt-3 list-disc space-y-2 pl-5">{t.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
            </section>
          )}
          {t.photos && <section id="photos"><h2 className="mb-5">Photos</h2><Gallery items={galleryItems(t.photos)} /></section>}
          {t.videos && <section><h2 className="mb-5">Videos</h2><div className="grid gap-3 sm:grid-cols-2">{t.videos.map((v, i) => <video key={v} controls preload="none" playsInline poster={photo(t.image).src} src={videoUrl(v)} aria-label={`${t.title}, video ${i + 1}`} className="aspect-video w-full rounded-card bg-lake-950" />)}</div></section>}
        </div>
        <aside className="max-lg:order-first">
          <div className="rounded-panel border border-lake-100 p-5 shadow-[0_24px_50px_-36px_rgb(10_35_49/0.6)] lg:sticky lg:top-20">
            {t.prices ? <dl className="space-y-3">{t.prices.map((p) => <div key={p.group}><dt className="text-stone">{p.group}</dt><dd><strong className="font-display text-3xl font-extrabold">{rupees(p.amount)}</strong> per person</dd></div>)}</dl>
              : <p className="font-display text-xl leading-snug font-extrabold">Ask us for a price for your dates and group size</p>}
            <dl className="my-5 divide-y divide-lake-100 border-y border-lake-100">{t.facts.map((f) => <div key={f.label} className="flex justify-between gap-6 py-2.5"><dt className="text-stone">{f.label}</dt><dd className="text-right font-semibold">{f.value}</dd></div>)}</dl>
            <div className="grid gap-2.5"><a href="#enquiry" className="btn-primary">Enquire about this trip</a><a href={whatsappLink(t.title)} target="_blank" rel="noopener" className="btn-outline"><BrandIcon name="whatsapp" />Ask on WhatsApp</a></div>
          </div>
        </aside>
      </div>
      <EnquirySection trip={t.title} />
      <section className="wrap pb-14 lg:pb-20"><SectionHead title="Similar trips" href="/tours/" linkText="All trips" /><div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <TourCard key={r.slug} tour={toCard(r)} />)}</div></section>
    </>
  );
}

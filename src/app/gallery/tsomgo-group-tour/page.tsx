import Link from "next/link";
import { Gallery } from "@/components/gallery";
import { galleryItems } from "@/components/gallery-items";
import { PageHero } from "@/components/page-hero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Tsomgo Group Tour Photos", description: "Photographs from a group tour with Lord Tours and Travels to Tsomgo Lake in East Sikkim.", path: "/gallery/tsomgo-group-tour/", image: "tsomgo-group-1" });

export default function TsomgoGallery() {
  return <><PageHero title="Tsomgo group tour" crumbs={[{ label: "Gallery", href: "/gallery/" }, { label: "Tsomgo group tour" }]} path="/gallery/tsomgo-group-tour/" /><div className="wrap section"><Gallery items={galleryItems(Array.from({ length: 14 }, (_, i) => `tsomgo-group-${i + 1}`), undefined, 4)} /><p className="mt-10"><Link href="/private-day-tour/" className="link">See the day trip to Tsomgo Lake</Link></p></div></>;
}

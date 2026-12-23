import Link from "next/link";
import { Gallery } from "@/components/gallery";
import { galleryItems } from "@/components/gallery-items";
import { PageHero } from "@/components/page-hero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Photo Gallery", description: "Photographs from our treks and tours in Sikkim, Darjeeling and Nepal.", path: "/gallery/", image: "gallery-7" });

export default function GalleryPage() {
  return <><PageHero title="Photo gallery" crumbs={[{ label: "Gallery" }]} path="/gallery/" /><div className="wrap section"><Gallery items={galleryItems(Array.from({ length: 20 }, (_, i) => `gallery-${20 - i}`), undefined, 4)} /><p className="mt-10"><Link href="/gallery/tsomgo-group-tour/" className="link">See photos from the Tsomgo group tour</Link></p></div></>;
}

import type { MetadataRoute } from "next";
import { adventurePath, adventures, destinations, site, tourTypes, tours } from "@/lib/content";
import { photoUrl } from "@/lib/photos";

export const dynamic = "force-static";

const page = (path: string, images: string[] = [], priority = 0.6): MetadataRoute.Sitemap[number] => ({ url: site.url + path, priority, images: images.map(photoUrl) });

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    page("/", ["kanchenjunga"], 1), page("/tours/", [], 0.9), page("/destinations/", [], 0.9), page("/activities/", ["rafting"], 0.8), page("/private-day-tour/", [], 0.8),
    ...["/about-us/", "/gallery/", "/gallery/tsomgo-group-tour/", "/contact/", "/faq/"].map((p) => page(p, [], 0.5)),
    ...["/booking-terms/", "/how-to-pay/", "/privacy-policy/"].map((p) => page(p, [], 0.2)),
    ...destinations.map((d) => page(`/destinations/${d.slug}/`, [d.image], 0.9)),
    ...tourTypes.map((t) => page(`/tours/type/${t.slug}/`, [t.image], 0.7)),
    ...tours.filter((t) => !t.canonical).map((t) => page(`/tours/${t.slug}/`, [t.image, ...(t.photos ?? [])], 0.8)),
    ...adventures.map((a) => page(adventurePath(a.slug), [a.image], 0.7)),
  ];
}

import toursJson from "@/data/tours.json";
import destinationsJson from "@/data/destinations.json";
import adventuresJson from "@/data/adventures.json";
import siteJson from "@/data/site.json";

export type Day = { title: string; text?: string; by?: string; stay?: string; alt?: number; top?: { name: string; alt: number } };
export type Fact = { label: string; value: string };
export type LinkItem = { label: string; href: string };
export type Tour = {
  slug: string; title: string; days: number; daysLabel?: string; dest: string[]; types: string[]; image: string; featured?: boolean;
  summary: string; overview: string[]; facts: Fact[]; highlights?: string[]; notes?: string[]; included?: string[]; permits?: Fact[];
  prices?: { group: string; amount: number }[]; itinerary: Day[]; itineraryTitle?: string; step?: string;
  photos?: string[]; videos?: string[];
  /** Slug of the page Google should index when two tours share an itinerary */
  canonical?: string;
};
export type Destination = {
  slug: string; title: string; seoTitle: string; image: string; summary: string; text: string[]; info: string; best?: string;
  places: LinkItem[]; activities: LinkItem[];
};
export type Adventure = {
  slug: string; title: string; image: string; summary: string; text: string[]; facts?: Fact[]; itinerary?: Day[]; related?: string;
  sections?: { title: string; text: string[] }[]; table?: { caption: string; head: string[]; rows: string[][] };
  species?: { place: string; note: string; birds: string[] }[];
};

export const tours: Tour[] = toursJson;
export const destinations: Destination[] = destinationsJson;
export const adventures: Adventure[] = adventuresJson;
export const site = siteJson;

export const tourTypes = [
  { slug: "trekking", name: "Trekking", heading: "Treks in Sikkim, Darjeeling and Nepal", intro: "From a one-day forest walk above Gangtok to the high passes of Nepal.", image: "sanctuary" },
  { slug: "tours", name: "Tours by road", heading: "Sightseeing tours by road", intro: "Lakes, valleys and hill towns in Sikkim, Darjeeling and Bhutan.", image: "kupup" },
  { slug: "culture-tours", name: "Culture tours", heading: "Culture tours in Nepal and Bhutan", intro: "Monasteries, dzongs and mountain villages.", image: "nepal" },
  { slug: "camping", name: "Camping", heading: "Treks with camping", intro: "Treks that combine tea houses with nights in camp.", image: "tshoka-camp" },
  { slug: "adventure", name: "Adventure day trips", heading: "Adventure day trips", intro: "Short adventures you can do from Gangtok.", image: "tinjurey" },
];

export const adventurePath = (slug: string) => `/activities/${slug}/`;
export const destinationTitle = (slug: string) => destinations.find((d) => d.slug === slug)!.title;
export const daysLabel = (tour: Tour) => tour.daysLabel ?? (tour.days === 1 ? "1 day" : `${tour.days} days`);
export const metres = (n: number) => `${n.toLocaleString("en-IN")} m`;
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const tel = (phone: { tel: string }) => `tel:${phone.tel}`;

export function whatsappLink(about?: string) {
  const text = about ? `Hello, I would like to know more about: ${about}` : "Hello, I would like to plan a trip with you.";
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;
}

/** The part of a tour that cards and filters need, so full itineraries are not sent to the browser. */
export type TourCardData = { slug: string; title: string; summary: string; image: string; days: number; daysLabel: string; dest: string[]; types: string[]; place: string; from?: number; highest?: string };
export function toCard(tour: Tour): TourCardData {
  // Only a stated highest point counts: the highest altitude in an itinerary can be lower than the pass or summit.
  const highest = tour.facts.find((f) => f.label === "Highest point")?.value.match(/^([\d,]+ m)\b/)?.[1];
  return {
    slug: tour.slug, title: tour.title, summary: tour.summary, image: tour.image, days: tour.days, daysLabel: daysLabel(tour), dest: tour.dest, types: tour.types,
    place: [...tour.dest].reverse().map(destinationTitle).join(" and "),
    from: tour.prices && Math.min(...tour.prices.map((p) => p.amount)), highest,
  };
}

export type ElevationPoint = { day: number; alt: number; name: string; title: string };
/** High points passed and overnight altitudes in walking order. Empty when a tour has too few altitudes to draw. */
export function elevationPoints(itinerary: Day[] = []): ElevationPoint[] {
  const points = itinerary.flatMap((d, i) => [
    ...(d.top ? [{ day: i + 1, alt: d.top.alt, name: d.top.name, title: d.title }] : []),
    ...(d.alt ? [{ day: i + 1, alt: d.alt, name: d.stay ?? "Overnight", title: d.title }] : []),
  ]);
  const altitudes = points.map((p) => p.alt);
  return points.length >= 5 && Math.max(...altitudes) - Math.min(...altitudes) > 700 ? points : [];
}

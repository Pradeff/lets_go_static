import { PageHero } from "@/components/page-hero";
import { TourExplorer } from "@/components/tour-explorer";
import { destinations, toCard, tourTypes, tours } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "All Tours and Treks", description: "All our tours and treks in Sikkim, Darjeeling, Nepal and Bhutan, from 1 to 17 days. Filter by destination, type and length.", path: "/tours/", image: "sanctuary" });

export default function Tours() {
  return (
    <>
      <PageHero title="All tours and treks" intro="Filter by where you want to go, what you want to do and how long you have." crumbs={[{ label: "Trips" }]} path="/tours/" />
      <div className="wrap section"><TourExplorer tours={tours.map(toCard)} destinations={destinations.map((d) => ({ value: d.slug, label: d.title }))} types={tourTypes.map((t) => ({ value: t.slug, label: t.name }))} /></div>
    </>
  );
}

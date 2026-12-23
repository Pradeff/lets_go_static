import Link from "next/link";
import { PageHero } from "@/components/page-hero";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return <PageHero title="This page does not exist" intro="The address may be mistyped, or the page may have been removed." crumbs={[{ label: "Page not found" }]} path="/"><div className="mt-7 flex flex-wrap gap-3"><Link href="/tours/" className="btn-primary">See all trips</Link><Link href="/" className="btn-outline">Go to the home page</Link></div></PageHero>;
}

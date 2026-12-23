import { PageHero } from "@/components/page-hero";
import terms from "@/data/terms.json";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Booking Terms and Conditions", description: "Booking, payment, cancellation, insurance and liability terms for tours with Lord Tours and Travels.", path: "/booking-terms/" });

export default function Terms() {
  return <><PageHero title="Booking terms and conditions" crumbs={[{ label: "Booking terms and conditions" }]} path="/booking-terms/" /><ol className="wrap section max-w-4xl space-y-9">{terms.map((t, i) => <li key={t.title}><h2 className="mb-2 text-2xl sm:text-2xl">{i + 1}. {t.title}</h2>{t.text.map((p) => <p key={p} className="mt-3">{p}</p>)}</li>)}</ol></>;
}

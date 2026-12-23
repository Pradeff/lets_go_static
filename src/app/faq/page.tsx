import Link from "next/link";
import { Faqs } from "@/components/faqs";
import { PageHero } from "@/components/page-hero";
import faqs from "@/data/faqs.json";
import { JsonLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Frequently Asked Questions", description: "Answers about booking, advance payment, cancellation, permits, insurance and fitness.", path: "/faq/" });

export default function FaqPage() {
  return <><JsonLd data={{ "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }} /><PageHero title="Questions and answers" crumbs={[{ label: "Questions and answers" }]} path="/faq/" /><div className="wrap section max-w-4xl"><Faqs /><p className="mt-8">The full rules are in our <Link href="/booking-terms/" className="link">booking terms</Link>.</p></div></>;
}

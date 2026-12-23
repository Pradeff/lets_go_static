import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { site, tel } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "How to Pay", description: "Pay Lord Tours and Travels by bank transfer or PayPal. Account details and charges.", path: "/how-to-pay/" });

export default function Payment() {
  return (
    <>
      <PageHero title="How to pay" intro="Pay by bank transfer or PayPal." crumbs={[{ label: "How to pay" }]} path="/how-to-pay/" />
      <div className="wrap section max-w-4xl space-y-12">
        <section><h2 className="mb-5">Bank transfer</h2><dl className="divide-y divide-lake-100 rounded-card border border-lake-100 px-5">{site.bank.map((b) => <div key={b.label} className="grid gap-x-6 py-3.5 sm:grid-cols-[12rem_1fr]"><dt className="text-stone">{b.label}</dt><dd className="font-semibold break-words">{b.value}</dd></div>)}</dl><p className="mt-4">Bank service charges are paid by the traveller at the time of deposit.</p></section>
        <section><h2 className="mb-3">PayPal</h2><p>Send your payment to <strong>{site.emailAlt}</strong> and state what it is for. If you pay your balance by PayPal, a 5% handling charge is added to the outstanding amount.</p></section>
        <section><h2 className="mb-3">Before you pay</h2><p>Wait for our confirmation email or invoice. If payment details ever reach you that differ from this page, call us on <a href={tel(site.phones[0])} className="link">{site.phones[0].show}</a> first. See the <Link href="/booking-terms/" className="link">booking terms</Link> for the advance and balance.</p></section>
      </div>
    </>
  );
}

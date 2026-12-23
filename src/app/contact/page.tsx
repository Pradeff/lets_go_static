import Link from "next/link";
import { ContactList } from "@/components/contact-list";
import { Enquiry } from "@/components/enquiry-panel";
import { PageHero } from "@/components/page-hero";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Contact and Trip Enquiry", description: "Send your dates and group size, message us on WhatsApp or call our office below Titanic Park in Gangtok.", path: "/contact/" });

export default function Contact() {
  return (
    <>
      <PageHero title="Plan your trip" intro="Send your dates and group size, and we will reply as soon as we can." crumbs={[{ label: "Contact" }]} path="/contact/" />
      <div className="wrap section grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
        <div><h2 className="mb-7">Send an enquiry</h2><Enquiry /></div>
        <div className="self-start rounded-panel bg-lake-950 p-7 text-lake-100"><h2 className="mb-5 text-2xl text-white sm:text-2xl">Our office</h2><ContactList /><p className="mt-6 border-t border-white/15 pt-5">Ready to pay? See <Link href="/how-to-pay/" className="font-semibold text-white underline underline-offset-4">how to pay</Link>.</p></div>
      </div>
    </>
  );
}

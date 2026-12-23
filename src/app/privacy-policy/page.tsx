import { PageHero } from "@/components/page-hero";
import { site } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Privacy", description: "What happens to the details you send with an enquiry on this website.", path: "/privacy-policy/" });

export default function Privacy() {
  return (
    <>
      <PageHero title="Privacy" crumbs={[{ label: "Privacy" }]} path="/privacy-policy/" />
      <div className="wrap section max-w-4xl space-y-9">
        <section><h2 className="mb-3">When you send an enquiry</h2><p>The form asks for your name, email and phone number, and optionally your dates, group size and requirements. They are emailed to our office so that we can reply and plan your trip. This website does not keep a copy. To stop repeated sending, the server keeps a scrambled version of your network address with the time of your last enquiry.</p></section>
        <section><h2 className="mb-3">Cookies</h2><p>This website sets no cookies and has no advertising or analytics.</p></section>
        <section><h2 className="mb-3">Other services</h2><p>Links to WhatsApp, Google Maps, Facebook, Instagram and Tripadvisor open those services, which have their own privacy policies.</p></section>
        <section><h2 className="mb-3">Your details</h2><p>To ask what we hold about you or to have it deleted, write to <a href={`mailto:${site.email}`} className="link">{site.email}</a>.</p></section>
      </div>
    </>
  );
}

import reviews from "@/data/reviews.json";
import { site } from "@/lib/content";

export function Reviews() {
  return (
    <section className="wrap section">
      <div className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
        <div><h2>What travellers say</h2><p className="mt-3 text-stone">Short extracts from Tripadvisor.</p><a href={site.tripadvisor} target="_blank" rel="noopener" className="link mt-4 inline-block">Read the full reviews</a></div>
        <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
          {reviews.map((r) => <figure key={r.name} className="border-l-4 border-rhodo-600 pl-5"><blockquote className="font-display text-xl leading-snug font-bold">“{r.quote}”</blockquote><figcaption className="mt-3 text-stone"><strong className="text-lake-950">{r.name}</strong><br />{r.trip}</figcaption></figure>)}
        </div>
      </div>
    </section>
  );
}

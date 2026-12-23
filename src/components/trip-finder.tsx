import { Search } from "lucide-react";
import { destinations } from "@/lib/content";
import { LENGTHS } from "@/lib/filters";

const tabs = [["", "All trips"], ["trekking", "Treks"], ["tours", "Tours by road"], ["culture-tours", "Culture tours"]];

/** A plain GET form to /tours/, so it works before any JavaScript loads. */
export function TripFinder() {
  const select = "w-full cursor-pointer rounded-lg bg-transparent py-1 text-base font-semibold";
  return (
    <form action="/tours/" className="text-lake-950">
      <fieldset className="no-scrollbar flex gap-1 overflow-x-auto pl-1 md:pl-8">
        <legend className="sr-only">Type of trip</legend>
        {tabs.map(([value, label]) => (
          <label key={value} className="flex min-h-11 shrink-0 cursor-pointer items-center rounded-t-2xl bg-lake-950/70 px-4 font-semibold text-white has-checked:bg-white has-checked:text-lake-950 has-focus-visible:outline-3 has-focus-visible:-outline-offset-4 has-focus-visible:outline-sun sm:px-5">
            <input type="radio" name="type" value={value} defaultChecked={!value} className="sr-only" />{label}
          </label>
        ))}
      </fieldset>
      <div className="grid gap-2 rounded-card bg-white p-3 shadow-[0_24px_50px_-24px_rgb(10_35_49/0.5)] md:grid-cols-[1fr_1fr_auto] md:items-center md:rounded-full md:p-2.5 md:pl-8">
        <label className="rounded-xl px-3 py-1 md:border-r md:border-lake-100 md:px-0 md:pr-6"><span className="block text-sm text-stone">Where do you want to go?</span>
          <select name="destination" className={select}><option value="">Anywhere</option>{destinations.map((d) => <option key={d.slug} value={d.slug}>{d.title}</option>)}</select></label>
        <label className="rounded-xl px-3 py-1 md:px-6"><span className="block text-sm text-stone">How long do you have?</span>
          <select name="length" className={select}><option value="">Any length</option>{Object.entries(LENGTHS).map(([v, l]) => <option key={v} value={v}>{l.label}</option>)}</select></label>
        <button type="submit" className="btn-primary min-h-14 md:px-8"><Search aria-hidden className="size-5" />Find trips</button>
      </div>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import type { TourCardData } from "@/lib/content";
import { type Filters, LENGTHS, NO_FILTERS, filterTours } from "@/lib/filters";
import { TourCard } from "./tour-card";

type Option = { value: string; label: string };

export function TourExplorer({ tours, destinations, types }: { tours: TourCardData[]; destinations: Option[]; types: Option[] }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState("short");
  const groups: { name: keyof Filters; label: string; options: Option[] }[] = [
    { name: "destination", label: "Destination", options: destinations },
    { name: "type", label: "Type of trip", options: types },
    { name: "length", label: "Length", options: Object.entries(LENGTHS).map(([value, l]) => ({ value, label: l.label })) },
  ];

  // The page is static HTML with every trip in it; filters from the address are applied once it runs in the browser.
  useEffect(() => {
    const read = () => {
      const query = new URLSearchParams(location.search);
      const known = (name: keyof Filters) => groups.find((g) => g.name === name)!.options.some((o) => o.value === query.get(name)) ? query.get(name)! : "";
      setFilters({ destination: known("destination"), type: known("type"), length: known("length") });
    };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- options never change while the page is open
  }, []);

  const apply = (next: Filters) => {
    setFilters(next);
    const query = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
  };
  const found = filterTours(tours, filters).sort((a, b) => (sort === "short" ? a.days - b.days : b.days - a.days));
  const filtered = Object.values(filters).some(Boolean);

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
      <div className="grid min-w-0 content-start gap-4 lg:sticky lg:gap-6 lg:top-20 lg:self-start">
        {groups.map((g) => (
          <fieldset key={g.name} className="min-w-0">
            <legend className="mb-2 font-bold">{g.label}</legend>
            <div className="no-scrollbar flex gap-2 max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 max-lg:py-1 lg:flex-wrap">
              {g.options.map((o) => (
                <button key={o.value} type="button" aria-pressed={filters[g.name] === o.value} onClick={() => apply({ ...filters, [g.name]: filters[g.name] === o.value ? "" : o.value })}
                  className="min-h-11 shrink-0 rounded-full border border-lake-200 px-4 font-medium transition-colors hover:border-lake-600 aria-pressed:border-lake-950 aria-pressed:bg-lake-950 aria-pressed:text-white">{o.label}</button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div>
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-4"><h2 className="text-2xl sm:text-2xl"><span role="status">{found.length} {found.length === 1 ? "trip" : "trips"}</span></h2>{filtered && <button type="button" onClick={() => apply(NO_FILTERS)} className="link">Clear filters</button>}</div>
          <label className="flex items-center gap-3"><span>Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value)} className="field w-auto"><option value="short">Shortest first</option><option value="long">Longest first</option></select></label>
        </div>
        {found.length ? <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">{found.map((t, i) => <TourCard key={t.slug} tour={t} priority={!i} />)}</div>
          : <p className="rounded-card bg-lake-50 p-8">No trips match these filters. Clear one of them, or <a href="/contact/" className="link">ask us to plan a trip</a>.</p>}
      </div>
    </div>
  );
}

"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ElevationPoint } from "@/lib/content";
import { Elevation } from "./elevation";

export function TrekCompare({ treks }: { treks: { slug: string; title: string; days: string; points: ElevationPoint[] }[] }) {
  const [active, setActive] = useState(0);
  const trek = treks[active];
  return (
    <div className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
      <div className="min-w-0">
        <h2 className="text-white">Walk the climb before you book it</h2>
        <p className="mt-3 text-lake-200">Pick a trek and drag along the line to see how high you sleep each night.</p>
        <ul className="no-scrollbar mt-6 flex gap-2 max-lg:-mx-1 max-lg:overflow-x-auto max-lg:p-1 lg:flex-col">
          {treks.map((t, i) => <li key={t.slug} className="shrink-0"><button type="button" aria-pressed={i === active} onClick={() => setActive(i)} className="flex min-h-12 w-full items-center justify-between gap-4 rounded-full px-5 text-left font-semibold text-white hover:bg-white/10 focus-visible:outline-sun aria-pressed:bg-white aria-pressed:text-lake-950">{t.title}<span className="text-sm font-normal opacity-80">{t.days}</span></button></li>)}
        </ul>
      </div>
      <div className="min-w-0"><Elevation key={trek.slug} points={trek.points} dark /><Link href={`/tours/${trek.slug}/`} className="btn-light mt-7">See the {trek.title} itinerary<ArrowRight aria-hidden className="size-4" /></Link></div>
    </div>
  );
}

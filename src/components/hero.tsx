"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";

export type Slide = { slug: string; title: string; heading: string; text: string; caption: string; trips: number; photo: ReactNode; thumb: ReactNode };

/** The visitor picks a destination and the photo, headline and link follow. Nothing moves by itself. */
export function Hero({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [active, setActive] = useState(0);
  // Later photos are only added to the page once asked for, so they don't slow the first load.
  const [loaded, setLoaded] = useState([0]);
  const load = (i: number) => setLoaded((l) => (l.includes(i) ? l : [...l, i]));
  const slide = slides[active];
  return (
    <section aria-label="Welcome" className="-mt-[3.875rem] p-1.5 sm:-mt-[4.125rem] sm:p-3">
      <div className="relative isolate flex min-h-[34rem] sm:min-h-[40rem] flex-col justify-end overflow-hidden rounded-panel bg-lake-950 text-white lg:min-h-[min(52rem,calc(100svh-6rem))]">
        {slides.map((s, i) => loaded.includes(i) && <div key={s.slug} className={`absolute inset-0 -z-10 transition-opacity duration-700 ${i === active ? "" : "opacity-0"}`}>{s.photo}</div>)}
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-lake-950/95 via-lake-950/55 to-lake-950/0 lg:via-lake-950/40" /><div className="absolute inset-0 -z-10 bg-linear-to-r from-lake-950/60 to-transparent to-60%" />
        <div className="wrap grid items-end gap-8 pt-28 pb-6 lg:grid-cols-[1fr_auto] lg:pb-10">
          <div>
            <h1 className="max-w-[15ch] sm:text-6xl lg:text-7xl">{slide.heading}</h1>
            <p className="mt-4 max-w-xl text-lg">{slide.text}</p>
            <Link href={`/destinations/${slide.slug}/`} className="btn-light mt-6">See {slide.trips} {slide.title} trips</Link>
          </div>
          <div>
            <p className="mb-3 text-[0.95rem] lg:text-right">{slide.caption}</p>
            <ul aria-label="Choose a destination" className="flex gap-2 sm:gap-3">
              {slides.map((s, i) => (
                <li key={s.slug} className="flex-1 lg:flex-none">
                  <button type="button" aria-pressed={i === active} onClick={() => { load(i); setActive(i); }} onPointerEnter={() => load(i)} onFocus={() => load(i)}
                    className="group relative block h-24 w-full overflow-hidden rounded-2xl border-2 border-white/50 transition-colors hover:border-white focus-visible:outline-sun aria-pressed:border-sun lg:h-32 lg:w-28">
                    {s.thumb}<span className="absolute inset-0 bg-linear-to-t from-lake-950/85 to-transparent" /><span className="absolute inset-x-0 bottom-2 text-sm font-bold sm:text-base">{s.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="wrap pb-6 lg:pb-8">{children}</div>
      </div>
    </section>
  );
}

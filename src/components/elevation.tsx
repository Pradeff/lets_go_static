"use client";

import { useId, useState } from "react";
import { type ElevationPoint, metres } from "@/lib/content";

/** Drag or use the arrow keys to walk through the trek day by day. */
export function Elevation({ points, dark = false }: { points: ElevationPoint[]; dark?: boolean }) {
  const alts = points.map((p) => p.alt);
  const max = Math.max(...alts), min = Math.min(...alts), peak = alts.indexOf(max);
  const [chosen, setChosen] = useState(peak);
  const id = useId();
  const index = Math.min(chosen, points.length - 1);
  const floor = Math.max(0, min - (max - min) * 0.3);
  const x = (i: number) => (i / (points.length - 1)) * 100;
  const y = (alt: number) => 96 - ((alt - floor) / (max - floor)) * 86;
  const line = points.map((p, i) => `${x(i)},${y(p.alt)}`).join(" ");
  const p = points[index];
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setChosen(Math.max(0, Math.min(points.length - 1, Math.round(((e.clientX - box.left) / box.width) * (points.length - 1)))));
  };
  return (
    <figure className={dark ? "text-[#8ec5dc]" : "text-lake-600"}>
      <div className={`mb-5 flex min-h-19 flex-wrap items-end gap-x-5 gap-y-1 ${dark ? "text-white" : "text-lake-950"}`}>
        <p className="font-display text-4xl font-extrabold tabular-nums sm:text-5xl">{metres(p.alt)}</p>
        <p className="leading-snug"><strong>Day {p.day}: {p.title}</strong><br />{p.name}{index === peak && ", the highest altitude listed"}</p>
      </div>
      <div className="relative h-44 touch-pan-y sm:h-60" onPointerMove={pick} onPointerDown={pick}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-visible">
          <polygon points={`0,100 ${line} 100,100`} fill="currentColor" opacity={dark ? 0.2 : 0.13} />
          <polyline points={line} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <span aria-hidden className="absolute inset-y-0 w-px bg-current opacity-60" style={{ left: `${x(index)}%` }} />
        <span aria-hidden className={`absolute size-4.5 -translate-1/2 rounded-full border-[3px] ${dark ? "border-lake-950 bg-sun" : "border-white bg-rhodo-600"}`} style={{ left: `${x(index)}%`, top: `${y(p.alt)}%` }} />
      </div>
      <label htmlFor={id} className="sr-only">Move through the days of the trek</label>
      <input id={id} type="range" min={0} max={points.length - 1} value={index} onChange={(e) => setChosen(+e.target.value)} aria-valuetext={`Day ${p.day}, ${p.name}, ${metres(p.alt)}`} className={`block h-8 w-full ${dark ? "accent-sun" : "accent-rhodo-600"}`} />
      <figcaption className={`flex justify-between text-[0.95rem] ${dark ? "text-lake-200" : "text-stone"}`}><span>Day {points[0].day}</span><span>Day {points.at(-1)!.day}</span></figcaption>
    </figure>
  );
}

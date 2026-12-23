"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

/** A row that scrolls natively by touch, trackpad and keyboard; the buttons only call scrollBy. */
export function Carousel({ label, heading, children }: { label: string; heading: ReactNode; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = () => {
    const el = row.current!;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  useEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row.current!);
    return () => observer.disconnect();
  }, []);
  const move = (direction: number) => row.current!.scrollBy({ left: direction * row.current!.clientWidth * 0.8, behavior: "smooth" });
  const button = "grid size-12 place-items-center rounded-full border border-lake-200 bg-white transition-colors enabled:hover:bg-lake-950 enabled:hover:text-white disabled:cursor-default disabled:opacity-35";
  return (
    <section aria-label={label}>
      <div className="wrap mb-8 flex items-end justify-between gap-6">
        <div>{heading}</div>
        <div className="flex gap-2 max-sm:hidden">
          <button type="button" disabled={edge.start} onClick={() => move(-1)} aria-label="Show previous" className={button}><ArrowLeft aria-hidden /></button>
          <button type="button" disabled={edge.end} onClick={() => move(1)} aria-label="Show next" className={button}><ArrowRight aria-hidden /></button>
        </div>
      </div>
      <ul ref={row} onScroll={measure} tabIndex={0} aria-label={label} className="no-scrollbar flex snap-x gap-5 overflow-x-auto scroll-smooth scroll-px-4 px-4 pb-2 sm:scroll-px-6 sm:px-6 lg:scroll-px-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] [&>li]:shrink-0 [&>li]:snap-start">{children}</ul>
    </section>
  );
}

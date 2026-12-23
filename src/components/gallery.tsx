"use client";

import { type MouseEvent, type ReactNode, useEffect } from "react";

export type GalleryItem = { key: string; full: string; alt: string; thumb: ReactNode };

// Fancybox is loaded on the first click, so it costs nothing on page load
let loaded: typeof import("@fancyapps/ui/dist/fancybox/").Fancybox | undefined;
const fancybox = async () => (loaded ??= (await Promise.all([import("@fancyapps/ui/dist/fancybox/"), import("@fancyapps/ui/dist/fancybox/fancybox.css")]))[0].Fancybox);

export function Gallery({ items, mosaic = false }: { items: GalleryItem[]; mosaic?: boolean }) {
  useEffect(() => () => loaded?.close(), []);
  const open = async (e: MouseEvent, startIndex: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // let the visitor open the photo in a new tab
    e.preventDefault();
    (await fancybox()).show(items.map((i) => ({ src: i.full, caption: i.alt, type: "image" as const })), { startIndex });
  };
  return (
    <ul className={`grid grid-cols-2 gap-1.5 sm:gap-2 ${mosaic ? "auto-rows-[8rem] sm:auto-rows-[11rem] lg:grid-cols-4" : "md:grid-cols-3 xl:grid-cols-4"}`}>
      {items.map((item, i) => (
        <li key={item.key} className={mosaic && i === 0 ? "col-span-2 row-span-2" : ""}>
          {/* Without JavaScript the link still opens the full photo */}
          <a href={item.full} onClick={(e) => open(e, i)} aria-label={`Open photo: ${item.alt}`} className={`group block size-full overflow-hidden rounded-xl ${mosaic ? "" : "aspect-[4/3]"}`}>{item.thumb}</a>
        </li>
      ))}
    </ul>
  );
}

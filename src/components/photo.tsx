import { photo } from "@/lib/photos";

export function Photo({ name, sizes, className = "", alt, priority }: { name: string; sizes: string; className?: string; alt?: string; priority?: boolean }) {
  const p = photo(name);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- sizes are made by scripts/fetch-images.mjs, no image server on static hosting
    <img src={p.src} srcSet={p.srcSet} sizes={p.srcSet && sizes} width={p.width} height={p.height} alt={alt ?? p.alt} style={{ objectPosition: p.focus }}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" className={`bg-lake-100 object-cover ${className}`} />
  );
}

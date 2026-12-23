import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd, absolute } from "@/lib/seo";
import { Photo } from "./photo";

export type Crumb = { label: string; href?: string };

export function PageHero({ title, intro, photo, crumbs, path, children }: { title: string; intro?: string; photo?: string; crumbs: Crumb[]; path: string; children?: ReactNode }) {
  const trail = [{ label: "Home", href: "/" }, ...crumbs];
  const list = (
    <nav aria-label="Breadcrumb">
      <ol className="mb-3 flex flex-wrap gap-x-2 text-sm">
        {trail.map((c, i) => <li key={c.label} className="flex gap-2">{i > 0 && <span aria-hidden className="opacity-60">/</span>}{c.href ? <Link href={c.href} className="underline underline-offset-4">{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>)}
      </ol>
    </nav>
  );
  return (
    <>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: absolute(c.href ?? path) })) }} />
      <div className="-mt-[3.875rem] p-1.5 sm:-mt-[4.125rem] sm:p-3">
        <div className={`relative isolate flex items-end overflow-hidden rounded-panel ${photo ? "min-h-[19rem] bg-lake-950 text-white sm:min-h-[22rem] lg:min-h-[26rem]" : "bg-lake-50"}`}>
          {photo && <><Photo name={photo} sizes="100vw" alt="" priority className="absolute inset-0 -z-10 size-full" /><div className="absolute inset-0 -z-10 bg-linear-to-t from-lake-950/90 via-lake-950/45 to-lake-950/5" /></>}
          <div className="wrap pt-24 pb-6 lg:pb-10">
            {list}
            <h1 className="max-w-[20ch]">{title}</h1>
            {intro && <p className="mt-3 max-w-2xl sm:text-lg">{intro}</p>}
            {children}
          </div>
        </div>
      </div>
    </>
  );
}

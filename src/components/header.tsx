"use client";

import { ChevronDown, ChevronRight, Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";

/** A menu entry. `items` makes a submenu (any depth); `mega` shows the submenu as columns on wide screens. */
export type MenuItem = { label: string; href?: string; items?: MenuItem[]; mega?: boolean };

const hrefs = (item: MenuItem): string[] => [...(item.href ? [item.href] : []), ...(item.items ?? []).flatMap(hrefs)];
const panel = "rounded-card border border-lake-100 bg-white p-1.5 shadow-[0_18px_40px_-18px_rgb(10_35_49/0.45)]";
const row = "flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-[0.95rem] hover:bg-lake-50 aria-[current]:font-bold aria-[current]:text-rhodo-600";

export function Header({ logo, name, company, phone, items }: { logo: ReactNode; name: string; company: string; phone: { show: string; href: string }; items: MenuItem[] }) {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => { setOpen(null); drawer.current?.close(); }, [path]);
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !nav.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, []);

  const current = (href?: string) => (href === path ? "page" : undefined);

  // Desktop dropdown; an entry with its own items opens a flyout to the side on hover or keyboard focus
  const dropdown = (list: MenuItem[]) => (
    <ul className={`${panel} min-w-56`}>
      {list.map((sub) => (
        <li key={sub.label} className="group/sub relative">
          <Link href={sub.href!} aria-current={current(sub.href)} className={row}>{sub.label}{sub.items && <ChevronRight aria-hidden className="size-4 text-stone" />}</Link>
          {sub.items && <div className="invisible absolute top-0 left-full pl-1.5 opacity-0 transition group-focus-within/sub:visible group-focus-within/sub:opacity-100 group-hover/sub:visible group-hover/sub:opacity-100">{dropdown(sub.items)}</div>}
        </li>
      ))}
    </ul>
  );

  const mega = (list: MenuItem[]) => (
    <div className={`${panel} absolute inset-x-0 top-full mt-2 grid grid-cols-4 gap-x-4 p-4`}>
      {list.map((col) => (
        <div key={col.label}>
          <Link href={col.href!} aria-current={current(col.href)} className="block border-b border-lake-100 px-3 pb-2 font-display font-extrabold hover:text-rhodo-600">{col.label}</Link>
          {col.items && <ul className="mt-1">{col.items.map((l) => <li key={l.label}><Link href={l.href!} aria-current={current(l.href)} className={`${row} py-1.5`}>{l.label}</Link></li>)}</ul>}
        </div>
      ))}
    </div>
  );

  // Off-canvas menu: every level folds open in place
  const tree = (list: MenuItem[], depth = 0): ReactNode => (
    <ul className={depth ? "ml-3 border-l border-lake-100 pl-2" : "divide-y divide-lake-100"}>
      {list.map((item) => (
        <li key={item.label}>
          {item.items ? (
            <details className="group/d" open={hrefs(item).includes(path) || undefined}>
              <summary className={`flex list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden ${depth ? "py-2" : "py-3 font-semibold"}`}>
                {item.label}<ChevronDown aria-hidden className="size-4 shrink-0 transition-transform group-open/d:rotate-180" />
              </summary>
              <div className="pb-2">{tree(item.href ? [{ label: "See all", href: item.href }, ...item.items] : item.items, depth + 1)}</div>
            </details>
          ) : <Link href={item.href!} aria-current={current(item.href)} className={`block aria-[current]:text-rhodo-600 ${depth ? "py-2" : "py-3 font-semibold"}`}>{item.label}</Link>}
        </li>
      ))}
    </ul>
  );

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-4 sm:pt-3">
      <nav ref={nav} aria-label="Main" className="relative mx-auto flex max-w-[86rem] items-center justify-between gap-3 rounded-full border border-lake-100 bg-white py-1.5 pr-1.5 pl-2 shadow-[0_6px_24px_-12px_rgb(10_35_49/0.35)]">
        <Link href="/" className="flex items-center gap-2 rounded-full">
          {logo}
          <span className="leading-tight"><span className="block font-display font-extrabold">{name}</span><span className="block text-xs text-stone max-sm:hidden">{company}</span></span>
        </Link>
        <ul className="hidden items-center lg:flex">
          {items.map((item) => (
            <li key={item.label} className={item.mega ? "" : "relative"}>
              {item.items ? (
                <>
                  <button type="button" aria-expanded={open === item.label} onClick={() => setOpen(open === item.label ? null : item.label)}
                    className={`flex min-h-10 items-center gap-1 rounded-full px-3 text-[0.95rem] font-semibold hover:bg-lake-50 ${hrefs(item).includes(path) ? "text-rhodo-600" : ""}`}>
                    {item.label}<ChevronDown aria-hidden className={`size-4 transition-transform ${open === item.label ? "rotate-180" : ""}`} />
                  </button>
                  {open === item.label && (item.mega ? mega(item.items) : <div className="absolute top-full left-0 mt-2">{dropdown(item.items)}</div>)}
                </>
              ) : (
                <Link href={item.href!} aria-current={current(item.href)} className="flex min-h-10 items-center rounded-full px-3 text-[0.95rem] font-semibold hover:bg-lake-50 aria-[current]:text-rhodo-600">{item.label}</Link>
              )}
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <a href={phone.href} className="btn px-3 hover:bg-lake-50 max-xl:hidden"><Phone aria-hidden className="size-4" />{phone.show}</a>
          <Link href="/contact/" className="btn-primary max-sm:hidden">Plan my trip</Link>
          <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Open menu" className="grid size-10 place-items-center rounded-full bg-lake-50 lg:hidden"><Menu aria-hidden className="size-5" /></button>
        </div>
      </nav>

      <dialog ref={drawer} aria-label="Menu" onClick={(e) => (e.target === e.currentTarget || (e.target as Element).closest("a")) && e.currentTarget.close()}
        className="ml-auto h-dvh max-h-none w-[min(21rem,88vw)] max-w-none rounded-l-panel bg-white text-lake-950 backdrop:bg-lake-950/60 open:animate-[drawer_.2s_ease-out]">
        <div className="flex min-h-full flex-col p-4">
          <div className="flex items-center justify-between"><p className="font-display text-lg font-extrabold">Menu</p><button type="button" onClick={() => drawer.current?.close()} aria-label="Close menu" className="grid size-10 place-items-center rounded-full bg-lake-50"><X aria-hidden className="size-5" /></button></div>
          <div className="my-3">{tree(items)}</div>
          <div className="mt-auto grid gap-2"><Link href="/contact/" className="btn-primary">Plan my trip</Link><a href={phone.href} className="btn-outline"><Phone aria-hidden className="size-4" />{phone.show}</a></div>
        </div>
      </dialog>
    </header>
  );
}

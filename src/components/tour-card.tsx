import { CalendarDays, MapPin, MountainSnow } from "lucide-react";
import Link from "next/link";
import { type TourCardData, rupees } from "@/lib/content";
import { Photo } from "./photo";

export function TourCard({ tour, className = "", priority }: { tour: TourCardData; className?: string; priority?: boolean }) {
  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card">
        <Photo name={tour.image} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 85vw" alt="" priority={priority} className="size-full transition-transform duration-500 group-hover:scale-[1.04]" />
        <p className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-bold"><CalendarDays aria-hidden className="size-4 text-rhodo-600" />{tour.daysLabel}</p>
      </div>
      <h3 className="mt-3"><Link href={`/tours/${tour.slug}/`} className="after:absolute after:inset-0 group-hover:text-rhodo-600">{tour.title}</Link></h3>
      <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.95rem] text-stone">
        <li className="flex items-center gap-1.5"><MapPin aria-hidden className="size-4" />{tour.place}</li>
        {tour.highest && <li className="flex items-center gap-1.5"><MountainSnow aria-hidden className="size-4" />Up to {tour.highest}</li>}
      </ul>
      <p className="mt-1.5 line-clamp-2 text-[0.95rem]">{tour.summary}</p>
      <p className="mt-auto pt-2 text-[0.95rem]">{tour.from ? <>From <strong className="text-lg">{rupees(tour.from)}</strong> per person</> : <span className="font-semibold text-stone">Price on request</span>}</p>
    </article>
  );
}

import { Flag, Moon, MountainSnow, Route } from "lucide-react";
import { type Day, metres } from "@/lib/content";

export function Itinerary({ days, step = "Day" }: { days: Day[]; step?: string }) {
  return (
    <ol>
      {days.map((d, i) => (
        <li key={i} className="relative grid gap-x-5 pb-8 pl-9 before:absolute before:top-3 before:bottom-[-0.75rem] before:left-[9px] before:w-0.5 before:bg-lake-100 last:pb-0 last:before:hidden sm:grid-cols-[4.5rem_1fr]">
          <span aria-hidden className="absolute top-1.5 left-0 size-5 rounded-full border-[5px] border-rhodo-600 bg-white" />
          <p className="font-display font-extrabold text-rhodo-600 sm:pt-0.5">{step} {i + 1}</p>
          <div>
            <h3>{d.title}</h3>
            {d.text && <p className="mt-1.5 max-w-[65ch]">{d.text}</p>}
            {(d.by || d.top || d.alt || d.stay) && (
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem] text-stone [&>li]:flex [&>li]:items-center [&>li]:gap-1.5 [&_svg]:size-4 [&_svg]:shrink-0">
                {d.by && <li><Route aria-hidden />{d.by}</li>}
                {d.top && <li><Flag aria-hidden />{d.top.name}, {metres(d.top.alt)}</li>}
                {d.alt && <li><MountainSnow aria-hidden />{d.top ? "Night at " : ""}{metres(d.alt)}</li>}
                {d.stay && <li><Moon aria-hidden />{d.stay}</li>}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

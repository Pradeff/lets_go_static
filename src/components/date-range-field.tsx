"use client";

import { CalendarDays, X } from "lucide-react";
import { lazy, Suspense, useRef, useState } from "react";
import type { DateRange } from "react-day-picker";

const DateCalendar = lazy(() => import("./date-calendar"));
const iso = (d?: Date) => (d ? d.toLocaleDateString("en-CA") : ""); // YYYY-MM-DD in the visitor's own time zone
const show = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Start and departure dates in one calendar. Posts `start` and `end` as YYYY-MM-DD, like the date inputs it replaces. */
export function DateRangeField({ errors }: { errors: Record<string, string> }) {
  const [range, setRange] = useState<DateRange>();
  const [months, setMonths] = useState(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const error = errors.start ?? errors.end;
  const nights = range?.from && range.to ? Math.round((range.to.getTime() - range.from.getTime()) / 864e5) : 0;
  const value = range?.from ? `${show(range.from)}${range.to ? ` – ${show(range.to)}` : " – choose a departure date"}` : "";
  const open = () => { setMonths(matchMedia("(min-width: 640px)").matches ? 2 : 1); dialog.current?.showModal(); };

  return (
    <div className="col-span-full">
      <span id="l-dates" className="mb-1.5 block font-semibold">Travel dates<span className="font-normal text-stone"> (optional)</span></span>
      <input type="hidden" name="start" value={iso(range?.from)} />
      <input type="hidden" name="end" value={iso(range?.to)} />
      <div className="relative">
        <button type="button" onClick={open} aria-haspopup="dialog" aria-labelledby="l-dates v-dates" aria-invalid={!!error} aria-describedby={error && "e-dates"}
          className="field flex items-center gap-3 pr-11 text-left aria-invalid:border-rhodo-600">
          <CalendarDays aria-hidden className="size-5 shrink-0 text-rhodo-600" />
          <span id="v-dates" className={value ? "" : "text-stone"}>{value || "Choose your start and departure dates"}</span>
        </button>
        {range?.from && <button type="button" onClick={() => setRange(undefined)} aria-label="Clear dates" className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full hover:bg-lake-50"><X aria-hidden className="size-4" /></button>}
      </div>
      {error && <p id="e-dates" className="mt-1 text-rhodo-700">{error}</p>}

      <dialog ref={dialog} aria-labelledby="h-dates" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-full max-w-none bg-white text-lake-950 backdrop:bg-lake-950/60 max-sm:mb-0 max-sm:rounded-t-panel sm:w-fit sm:rounded-panel">
        <div className="p-4 sm:p-6">
          <div className="mb-2 flex items-center justify-between gap-4">
            <div>
              <h2 id="h-dates" className="text-lg">Choose your dates</h2>
              <p className="text-sm text-stone" aria-live="polite">{!range?.from ? "Tap the day you arrive" : !range.to ? "Now tap the day you leave" : `${nights + 1} days, ${nights} ${nights === 1 ? "night" : "nights"}`}</p>
            </div>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="grid size-10 place-items-center rounded-full bg-lake-50"><X aria-hidden className="size-5" /></button>
          </div>
          <Suspense fallback={<div className="h-80" />}>
            <DateCalendar range={range} onSelect={setRange} today={today} months={months} />
          </Suspense>
          <div className="mt-3 flex justify-between gap-2 border-t border-lake-100 pt-3">
            <button type="button" onClick={() => setRange(undefined)} className="btn px-4 hover:bg-lake-50">Clear</button>
            <button type="button" onClick={() => dialog.current?.close()} className="btn-primary">Done</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

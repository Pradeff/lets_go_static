"use client";

import type { CSSProperties } from "react";
import { type DateRange, DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

const theme = {
  "--rdp-accent-color": "var(--color-rhodo-600)",
  "--rdp-accent-background-color": "var(--color-rhodo-50)",
  "--rdp-day-height": "2.5rem", "--rdp-day-width": "2.5rem",
  "--rdp-day_button-height": "2.375rem", "--rdp-day_button-width": "2.375rem",
  "--rdp-months-gap": "1.5rem",
} as CSSProperties;

/** Loaded only when the date picker is opened. */
export default function DateCalendar({ range, onSelect, today, months }: { range?: DateRange; onSelect: (r?: DateRange) => void; today: Date; months: number }) {
  return (
    <DayPicker mode="range" selected={range} onSelect={onSelect} disabled={{ before: today }} startMonth={today} defaultMonth={range?.from ?? today}
      numberOfMonths={months} weekStartsOn={1} autoFocus style={theme} className="mx-auto w-fit" />
  );
}

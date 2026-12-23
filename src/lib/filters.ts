import type { TourCardData } from "./content";

export const LENGTHS: Record<string, { label: string; min: number; max: number }> = {
  short: { label: "Up to 6 days", min: 1, max: 6 },
  medium: { label: "7 to 10 days", min: 7, max: 10 },
  long: { label: "More than 10 days", min: 11, max: Infinity },
};
export type Filters = { destination: string; type: string; length: string };
export const NO_FILTERS: Filters = { destination: "", type: "", length: "" };

export const filterTours = (tours: TourCardData[], f: Filters) =>
  tours.filter((t) => (!f.destination || t.dest.includes(f.destination)) && (!f.type || t.types.includes(f.type)) && (!f.length || (t.days >= LENGTHS[f.length].min && t.days <= LENGTHS[f.length].max)));

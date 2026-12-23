import { Plus } from "lucide-react";
import faqs from "@/data/faqs.json";

export function Faqs({ limit }: { limit?: number }) {
  return (
    <div className="divide-y divide-lake-200 border-y border-lake-200">
      {faqs.slice(0, limit).map((f) => (
        <details key={f.question} className="group">
          <summary className="flex list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">{f.question}<Plus aria-hidden className="size-5 shrink-0 text-rhodo-600 transition-transform group-open:rotate-45" /></summary>
          <p className="max-w-[65ch] pb-5">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

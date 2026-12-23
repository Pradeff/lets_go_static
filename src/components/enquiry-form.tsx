"use client";

import { CircleCheck, LoaderCircle } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { DateRangeField } from "./date-range-field";

type Props = { trip?: string; trips?: string[]; whatsapp: string; email: string; compact?: boolean };

export function EnquiryForm({ trip, trips, whatsapp, email, compact }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const summary = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (errors.form) summary.current?.focus(); }, [errors]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setErrors({});
    try {
      const response = await fetch("/api/enquiry.php", { method: "POST", body: new FormData(e.currentTarget) });
      const result = await response.json();
      if (result.ok) return setState("sent");
      setErrors({ form: "Check the fields marked below and send again.", ...result.errors });
    } catch {
      setErrors({ form: "Your enquiry could not be sent. Please use WhatsApp or email below. Your details are still in the form." });
    }
    setState("idle");
  }

  if (state === "sent") return (
    <div role="status" className="rounded-card bg-lake-50 p-7"><CircleCheck aria-hidden className="size-9 text-[#0f7a40]" /><h3 className="mt-3">Enquiry sent</h3><p className="mt-2">Thank you. We will reply by email or phone. If it is urgent, message us on <a href={whatsapp} target="_blank" rel="noopener" className="link">WhatsApp</a>.</p></div>
  );

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`f-${name}`} className="mb-1.5 block font-semibold">{label}{!props.required && <span className="font-normal text-stone"> (optional)</span>}</label>
      <input id={`f-${name}`} name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] && `e-${name}`} className="field aria-invalid:border-rhodo-600" {...props} />
      {errors[name] && <p id={`e-${name}`} className="mt-1 text-rhodo-700">{errors[name]}</p>}
    </div>
  );
  return (
    <form onSubmit={send} className={`grid gap-4 ${compact ? "" : "sm:grid-cols-2"}`}>
      {errors.form && <p ref={summary} tabIndex={-1} role="alert" className="col-span-full rounded-xl bg-rhodo-50 p-4 text-rhodo-700">{errors.form}</p>}
      <div aria-hidden className="absolute -left-[999rem]"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {trip ? <input type="hidden" name="trip" value={trip} /> : trips && (
        <div className="col-span-full"><label htmlFor="f-trip" className="mb-1.5 block font-semibold">Trip<span className="font-normal text-stone"> (optional)</span></label><select id="f-trip" name="trip" className="field"><option value="">Not decided yet</option>{trips.map((t) => <option key={t}>{t}</option>)}</select></div>
      )}
      {field("name", "Your name", { required: true, autoComplete: "name", minLength: 2, maxLength: 80 })}
      {field("email", "Email", { type: "email", required: true, autoComplete: "email" })}
      {field("phone", "Phone, with country code", { type: "tel", required: true, autoComplete: "tel", maxLength: 20 })}
      {field("people", "Number of people", { type: "number", min: 1, max: 100, inputMode: "numeric" })}
      <DateRangeField errors={errors} />
      <div className="col-span-full"><label htmlFor="f-message" className="mb-1.5 block font-semibold">Your requirements<span className="font-normal text-stone"> (optional)</span></label><textarea id="f-message" name="message" rows={compact ? 3 : 4} maxLength={3000} className="field" /></div>
      <div className="col-span-full">
        <button type="submit" disabled={state === "sending"} className="btn-primary w-full disabled:opacity-70 sm:w-auto">{state === "sending" && <LoaderCircle aria-hidden className="size-5 animate-spin" />}{state === "sending" ? "Sending…" : "Send enquiry"}</button>
        <p className="mt-3 text-[0.95rem] text-stone">We use your details only to reply. <a href="/privacy-policy/" className="link">Privacy</a>. You can also write to <a href={`mailto:${email}`} className="link">{email}</a> or <a href={whatsapp} target="_blank" rel="noopener" className="link">WhatsApp</a>.</p>
      </div>
    </form>
  );
}

import Link from "next/link";

export function SectionHead({ title, text, href, linkText }: { title: string; text?: string; href?: string; linkText?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div><h2>{title}</h2>{text && <p className="mt-2 max-w-2xl text-stone">{text}</p>}</div>
      {href && <Link href={href} className="link">{linkText}</Link>}
    </div>
  );
}

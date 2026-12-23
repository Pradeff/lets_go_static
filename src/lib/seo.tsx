import type { Metadata } from "next";
import { site } from "./content";
import { photoUrl } from "./photos";

export function pageMeta({ title, description, path, image = "kanchenjunga", canonical = path }: { title: string; description: string; path: string; image?: string; canonical?: string }): Metadata {
  const images = [photoUrl(image)];
  return {
    title, description, alternates: { canonical },
    openGraph: { title, description, url: path, siteName: site.name, type: "website", locale: "en_IN", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

export const companyRef = { "@id": `${site.url}/#company` };
export const absolute = (path: string) => site.url + path;

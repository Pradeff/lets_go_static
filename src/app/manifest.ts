import type { MetadataRoute } from "next";
import { site } from "@/lib/content";
import { photo } from "@/lib/photos";

export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return { name: `${site.name} – ${site.company}`, short_name: site.name, start_url: "/", display: "browser", background_color: "#ffffff", theme_color: "#0a2331", icons: [{ src: photo("logo").src, sizes: "any", type: "image/webp" }] };
}

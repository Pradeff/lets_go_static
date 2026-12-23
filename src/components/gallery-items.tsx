import { photo } from "@/lib/photos";
import type { GalleryItem } from "./gallery";
import { Photo } from "./photo";

export const galleryItems = (keys: string[], sizes = "(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw", eager = 0): GalleryItem[] =>
  keys.map((key, i) => ({ key, full: photo(key).src, alt: photo(key).alt, thumb: <Photo name={key} sizes={sizes} alt="" priority={i < eager} className="size-full transition-transform duration-500 group-hover:scale-[1.04]" /> }));

import photosJson from "@/data/photos.json";
import sizesJson from "@/data/photo-sizes.json"; // written by `npm run images`

type PhotoInfo = { source: string; alt: string; focus?: string };
const photos: Record<string, PhotoInfo> = photosJson;
const sizes: Record<string, number[]> = sizesJson;
const OLD_SITE = "https://www.letsgohimalaya.com/";

/** Until the photos are downloaded, the old site's copy is used. */
export function photo(key: string) {
  const info = photos[key];
  const size = sizes[key];
  if (!size) return { ...info, src: OLD_SITE + info.source, srcSet: undefined, width: undefined, height: undefined };
  const [width, height] = size;
  const srcSet = [480, 640, 960].filter((w) => w < width).map((w) => `/photos/${key}-${w}.webp ${w}w`).concat(`/photos/${key}.webp ${width}w`).join(", ");
  return { ...info, src: `/photos/${key}.webp`, srcSet, width, height };
}

export const photoUrl = (key: string) => new URL(photo(key).src, OLD_SITE).href;

/** `npm run images` downloads videos together with the photos. */
export const videoUrl = (name: string) => sizes.tinjurey ? `/videos/${name}.mp4` : `${OLD_SITE}wp-content/uploads/${name === "vid-1" ? "2020/05" : "2025/03"}/${name}.mp4`;

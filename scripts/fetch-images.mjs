// Downloads the photos and videos from the OLD WordPress site and saves photos as WebP in up to three sizes.
//   npm run images        Run once, while the old site is still online. Safe to repeat: finished files are skipped.
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const source = process.argv[2] ?? "https://www.letsgohimalaya.com/";
const photos = JSON.parse(await readFile("src/data/photos.json", "utf8"));
const tours = JSON.parse(await readFile("src/data/tours.json", "utf8"));
const sizesFile = "src/data/photo-sizes.json";
const sizes = JSON.parse(await readFile(sizesFile, "utf8"));
const videoFolder = { "vid-1": "2020/05" };
const failed = [];

async function download(path) {
  const response = await fetch(new URL(path, source), { signal: AbortSignal.timeout(180_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

await mkdir("public/photos", { recursive: true });
for (const [key, { source: path }] of Object.entries(photos)) {
  if (sizes[key] && existsSync(`public/photos/${key}.webp`)) continue;
  try {
    const original = sharp(await download(path)).rotate();
    const save = (width, name) => original.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public/photos/${name}.webp`);
    const full = await save(1920, key);
    for (const width of [480, 640, 960]) if (width < full.width) await save(width, `${key}-${width}`);
    sizes[key] = [full.width, full.height];
    console.log("ok     ", key);
  } catch (error) {
    failed.push(path);
    console.log("FAILED ", path, error.message);
  }
}
await writeFile(sizesFile, `${JSON.stringify(sizes, null, 2)}\n`);

await mkdir("public/videos", { recursive: true });
for (const video of tours.flatMap((t) => t.videos ?? [])) {
  if (existsSync(`public/videos/${video}.mp4`)) continue;
  const path = `wp-content/uploads/${videoFolder[video] ?? "2025/03"}/${video}.mp4`;
  try { await writeFile(`public/videos/${video}.mp4`, await download(path)); } catch (error) { failed.push(path); console.log("FAILED ", path, error.message); }
}

console.log(`\n${Object.keys(sizes).length} of ${Object.keys(photos).length} photos are ready.`);
console.log(failed.length ? `${failed.length} failed. Run "npm run images" again to retry:\n  ${failed.join("\n  ")}` : 'Nothing failed. Now run "npm run build".');
process.exitCode = failed.length ? 1 : 0;

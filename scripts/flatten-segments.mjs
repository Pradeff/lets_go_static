// next build (output: "export") writes prefetch files as out/x/__next.a/b/__PAGE__.txt, but the browser asks for
// out/x/__next.a.b.__PAGE__.txt. Copy each one to the name that is asked for, so prefetching works and nothing 404s.
import { copyFile, readdir } from "node:fs/promises";
import { join, sep } from "node:path";

let copied = 0;
for (const file of await readdir("out", { recursive: true })) {
  const parts = file.split(sep);
  const at = parts.findIndex((p) => p.startsWith("__next.") && !p.endsWith(".txt"));
  if (at < 0 || !file.endsWith(".txt")) continue;
  await copyFile(join("out", file), join("out", ...parts.slice(0, at), parts.slice(at).join(".")));
  copied++;
}
console.log(`${copied} prefetch files copied`);

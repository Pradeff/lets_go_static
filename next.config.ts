import type { NextConfig } from "next";

// Static export: `npm run build` writes plain files to out/, which any cPanel host can serve without Node.js.
const config: NextConfig = { output: "export", trailingSlash: true, images: { unoptimized: true }, poweredByHeader: false };
export default config;

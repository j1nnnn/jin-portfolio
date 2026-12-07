import type { NextConfig } from "next";
import { BASE_PATH, SITE_URL } from "./src/content/site";

const nextConfig: NextConfig = {
  output: "export",
  // From the build's SITE_URL: /reactportfolio on GitHub Pages, "" at the root on Cloudflare (ADR 0005).
  basePath: BASE_PATH,
  // Inlined into server and browser code, so src/content/site.ts reads the same address everywhere.
  env: { SITE_URL },
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;

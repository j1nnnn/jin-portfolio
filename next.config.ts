import type { NextConfig } from "next";
import { BASE_PATH, SITE_URL } from "./src/content/site";

const nextConfig: NextConfig = {
  output: "export",
  // From the site's address (src/content/site.ts): "" at the root of the Cloudflare site (ADR 0005).
  basePath: BASE_PATH,
  // Inlined into server and browser code, so src/content/site.ts reads the same address everywhere.
  env: { SITE_URL },
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

// Generated rather than kept in public/, so the sitemap line follows the build's SITE_URL (ADR 0005).
// Static export needs metadata routes marked static to prerender them to out/robots.txt.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}sitemap.xml` };
}

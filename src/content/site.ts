// Site-wide copy. Facts about Jin come only from cv.md / article-digest.md (career-ops).

/** Where the site is served (Cloudflare, ADR 0005) when the build sets no SITE_URL. */
export const DEFAULT_SITE_URL = "https://reactportfolio.jinnnn-dev.workers.dev/";

// The build's SITE_URL, if set (another host or a custom domain), decides the origin and the base
// path instead. next.config.ts inlines it, so server and browser code read the same value.
const siteAddress = new URL(process.env.SITE_URL || DEFAULT_SITE_URL);

/** The site's origin. Link previews need absolute URLs: unfurlers don't resolve relative ones. */
export const SITE_ORIGIN = siteAddress.origin;

/** next.config.ts's `basePath` ("" at a domain's root). Plain <a> links to files don't get it added automatically. */
export const BASE_PATH = siteAddress.pathname.replace(/\/+$/, "");

/** The live address: sitemap URLs and Person data are absolute under it. */
export const SITE_URL = `${SITE_ORIGIN}${BASE_PATH}/`;

export const site = {
  name: "Jinwoo Lim",
  identity: "Engineer · Inventor · Builder · Architect",
  subline: "An engineer first: I solve real-world problems, with the business sense to lead",
  /** Jin's own words, trimmed by him from his About line (2026-11-13): change only on his say-so. */
  description:
    "To me, technology and business are one craft. I see every problem from the top view, put the sharpest AI tools to work on everything below, and experiment until an idea works.",
};

// Public contact details (Jin, 2026-11-09). Never add a phone number: the deploy guard refuses one.
export const contact = {
  email: "devj49i@outlook.com",
  resumePath: `${BASE_PATH}/resume.pdf`,
  /** No booking link yet: the "Book a call" button stays hidden until this is set. */
  bookingUrl: null as string | null,
};

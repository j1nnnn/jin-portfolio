import { afterEach, describe, expect, it, vi } from "vitest";

// The build's SITE_URL decides where the site lives (ADR 0005). site.ts reads it once, at import.
async function siteBuiltFor(siteUrl: string | undefined) {
  vi.resetModules();
  vi.stubEnv("SITE_URL", siteUrl);
  return import("./site");
}

afterEach(() => vi.unstubAllEnvs());

describe("the site's address", () => {
  it("is the Cloudflare site, at its root, when the build sets no SITE_URL", async () => {
    const site = await siteBuiltFor(undefined);
    expect(site.SITE_URL).toBe("https://reactportfolio.jinnnn-dev.workers.dev/");
    expect(site.BASE_PATH).toBe("");
    expect(site.SITE_ORIGIN).toBe("https://reactportfolio.jinnnn-dev.workers.dev");
    expect(site.contact.resumePath).toBe("/resume.pdf");
  });

  it("follows the build's SITE_URL, base path included, with or without the trailing slash", async () => {
    for (const url of ["https://example.com/portfolio/", "https://example.com/portfolio"]) {
      const site = await siteBuiltFor(url);
      expect(site.SITE_URL).toBe("https://example.com/portfolio/");
      expect(site.BASE_PATH).toBe("/portfolio");
      expect(site.SITE_ORIGIN).toBe("https://example.com");
      expect(site.contact.resumePath).toBe("/portfolio/resume.pdf");
    }
  });
});

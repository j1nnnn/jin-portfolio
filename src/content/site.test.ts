import { afterEach, describe, expect, it, vi } from "vitest";

// The build's SITE_URL decides where the site lives (ADR 0005). site.ts reads it once, at import.
async function siteBuiltFor(siteUrl: string | undefined) {
  vi.resetModules();
  vi.stubEnv("SITE_URL", siteUrl);
  return import("./site");
}

afterEach(() => vi.unstubAllEnvs());

describe("the site's address", () => {
  it("is GitHub Pages under /reactportfolio when the build sets no SITE_URL", async () => {
    const site = await siteBuiltFor(undefined);
    expect(site.SITE_URL).toBe("https://j1nnnn.github.io/reactportfolio/");
    expect(site.BASE_PATH).toBe("/reactportfolio");
    expect(site.SITE_ORIGIN).toBe("https://j1nnnn.github.io");
    expect(site.contact.resumePath).toBe("/reactportfolio/resume.pdf");
  });

  it("is the domain's root for a Cloudflare build, with or without the trailing slash", async () => {
    for (const url of ["https://reactportfolio.jin.workers.dev/", "https://reactportfolio.jin.workers.dev"]) {
      const site = await siteBuiltFor(url);
      expect(site.SITE_URL).toBe("https://reactportfolio.jin.workers.dev/");
      expect(site.BASE_PATH).toBe("");
      expect(site.SITE_ORIGIN).toBe("https://reactportfolio.jin.workers.dev");
      expect(site.contact.resumePath).toBe("/resume.pdf");
    }
  });
});

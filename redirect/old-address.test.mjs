import { describe, expect, it } from "vitest";
import worker, { NEW_SITE } from "./old-address.mjs";

const visit = (url) => worker.fetch(new Request(url));

describe("the old reactportfolio address", () => {
  it("sends the home page to the new site, permanently", async () => {
    const res = await visit("https://reactportfolio.jinnnn-dev.workers.dev/");
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(NEW_SITE);
  });

  it("keeps the page and the query", async () => {
    const res = await visit("https://reactportfolio.jinnnn-dev.workers.dev/work/jepa?focus=demo");
    expect(res.headers.get("location")).toBe("https://jin-portfolio.jinnnn-dev.workers.dev/work/jepa?focus=demo");
  });

  it("keeps the résumé link working", async () => {
    const res = await visit("https://reactportfolio.jinnnn-dev.workers.dev/resume.pdf");
    expect(res.headers.get("location")).toBe("https://jin-portfolio.jinnnn-dev.workers.dev/resume.pdf");
  });
});

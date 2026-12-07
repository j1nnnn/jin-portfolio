import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

// GitHub Pages only forwards to the Cloudflare site (ADR 0005). The script runs over a Cloudflare
// build's sitemap; these tests give it one and read what it writes.
const SCRIPT = resolve("scripts/github-pages-redirect.mjs");
const NEW = "https://reactportfolio.jin.workers.dev";

let dir = "";
afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

function run(sitemapUrls: string[]) {
  dir = mkdtempSync(join(tmpdir(), "gh-redirect-"));
  mkdirSync(join(dir, "out"));
  const locs = sitemapUrls.map((u) => `<url><loc>${u}</loc></url>`).join("");
  writeFileSync(join(dir, "out", "sitemap.xml"), `<urlset>${locs}</urlset>`);
  const r = spawnSync(process.execPath, [SCRIPT, "out"], { cwd: dir, encoding: "utf8" });
  const read = (file: string) => readFileSync(join(dir, "redirect-out", file), "utf8");
  return { status: r.status, stderr: r.stderr, read, has: (file: string) => existsSync(join(dir, "redirect-out", file)) };
}

/** Runs a page's forwarding script with a fake location and returns where it sent the visitor. */
function forwardFrom(html: string, href: string) {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];
  const url = new URL(href);
  let went = "";
  const location = { pathname: url.pathname, search: url.search, hash: url.hash, replace: (to: string) => (went = to) };
  new Function("location", script)(location);
  return went;
}

describe("the GitHub Pages redirect", () => {
  it("forwards each old page to the same page on the new site", () => {
    const site = run([`${NEW}/`, `${NEW}/work/jepa`]);
    expect(site.status).toBe(0);
    const home = site.read("index.html");
    expect(home).toContain(`<meta http-equiv="refresh" content="0; url=${NEW}/">`);
    expect(home).toContain(`<link rel="canonical" href="${NEW}/">`);
    expect(forwardFrom(home, "https://j1nnnn.github.io/reactportfolio/?focus=jepa")).toBe(`${NEW}/?focus=jepa`);
    const jepa = site.read("work/jepa.html");
    expect(forwardFrom(jepa, "https://j1nnnn.github.io/reactportfolio/work/jepa#plan")).toBe(`${NEW}/work/jepa#plan`);
    expect(site.has(".nojekyll")).toBe(true);
  });

  it("forwards any other old path through the 404 page", () => {
    const notFound = run([`${NEW}/`]).read("404.html");
    for (const [old, now] of [
      ["/reactportfolio/resume.pdf", "/resume.pdf"],
      ["/reactportfolio/og/home.png", "/og/home.png"],
      ["/reactportfolio/work/new-project", "/work/new-project"],
      ["/reactportfolio/work/new-project.html", "/work/new-project"],
      ["/reactportfolio", "/"],
    ]) {
      expect(forwardFrom(notFound, `https://j1nnnn.github.io${old}`)).toBe(`${NEW}${now}`);
    }
  });

  it("refuses a sitemap built for GitHub Pages", () => {
    const site = run(["https://j1nnnn.github.io/reactportfolio/"]);
    expect(site.status).toBe(2);
    expect(site.stderr).toContain("isn't a Cloudflare build's");
  });
});

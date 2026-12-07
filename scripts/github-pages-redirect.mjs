#!/usr/bin/env node
// GitHub Pages now only forwards visitors to the Cloudflare site (ADR 0005). Old links
// (j1nnnn.github.io/reactportfolio/...) keep working: each page goes to the same page there.
//
//   node scripts/github-pages-redirect.mjs [outDir] [--publish]
//
// Reads outDir/sitemap.xml from a build made for Cloudflare (`npm run deploy:cloudflare` makes one)
// and writes redirect-out/: one small page per sitemap page at its old GitHub Pages path, plus a
// 404.html that forwards any other old path (the résumé, preview images, pages added later).
// --publish replaces the gh-pages branch with redirect-out/, so the old copy of the site is gone.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const page = ({ target, script }) =>
  `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Jinwoo Lim: this site has moved</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>${script}</script>
</head>
<body>
<p>This site has moved to <a href="${target}">${target}</a>.</p>
</body>
</html>
`;

/** Where an old GitHub Pages path goes on the new site. Kept in sync with the 404 page's script. */
export function newPath(oldPath) {
  const path = oldPath
    .replace(/^\/reactportfolio(?=\/|$)/, "")
    .replace(/\.html$/, "")
    .replace(/\/index$/, "/");
  return path || "/";
}

/** Files for the gh-pages branch: { "index.html": "...", "work/jepa.html": "...", "404.html": "..." }. */
export function redirectSite(siteUrls) {
  const origin = new URL(siteUrls[0]).origin;
  const files = { ".nojekyll": "" };
  for (const url of siteUrls) {
    const { pathname } = new URL(url);
    const file = pathname === "/" ? "index.html" : `${pathname.slice(1)}.html`;
    const target = `${origin}${pathname}`;
    files[file] = page({ target, script: `location.replace(${JSON.stringify(target)}+location.search+location.hash);` });
  }
  // Any other old path: the same path on the new site (newPath, inlined). Without script, the home page.
  const forward =
    `var p=location.pathname.replace(/^\\/reactportfolio(?=\\/|$)/,"").replace(/\\.html$/,"").replace(/\\/index$/,"/")||"/";` +
    `location.replace(${JSON.stringify(origin)}+p+location.search+location.hash);`;
  files["404.html"] = page({ target: `${origin}/`, script: forward });
  return files;
}

function main() {
  const args = process.argv.slice(2);
  const outDir = resolve(args.find((a) => !a.startsWith("--")) ?? "out");
  const sitemapFile = join(outDir, "sitemap.xml");
  if (!existsSync(sitemapFile)) {
    console.error(`github-pages-redirect: ${sitemapFile} not found. Run \`npm run deploy:cloudflare\` first.`);
    process.exit(2);
  }
  const urls = [...readFileSync(sitemapFile, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (urls.length === 0 || urls.some((u) => new URL(u).hostname.endsWith("github.io"))) {
    console.error("github-pages-redirect: the sitemap isn't a Cloudflare build's. Run `npm run deploy:cloudflare` first.");
    process.exit(2);
  }

  const dest = resolve("redirect-out");
  rmSync(dest, { recursive: true, force: true });
  for (const [file, html] of Object.entries(redirectSite(urls))) {
    mkdirSync(dirname(join(dest, file)), { recursive: true });
    writeFileSync(join(dest, file), html);
  }
  console.log(`github-pages-redirect: ${Object.keys(redirectSite(urls)).length} files in redirect-out, forwarding to ${new URL(urls[0]).origin}`);

  if (args.includes("--publish")) {
    const r = spawnSync(
      process.execPath,
      ["node_modules/gh-pages/bin/gh-pages.js", "-d", "redirect-out", "--dotfiles", "-m", "Forward to the Cloudflare site (ADR 0005)"],
      { stdio: "inherit" },
    );
    if (r.status !== 0) process.exit(r.status ?? 1);
    console.log("github-pages-redirect: published to the gh-pages branch");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();

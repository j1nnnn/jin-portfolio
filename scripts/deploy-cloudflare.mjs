#!/usr/bin/env node
// Deploy to Cloudflare (ADR 0005): build for the Cloudflare address, run the full deploy guard
// (private names included, so this runs on Jin's machine, where .deploy-guard-blocklist lives),
// then upload out/ with wrangler.
//
//   npm run deploy:cloudflare             build, guard, deploy
//   npm run deploy:cloudflare -- --dry-run  build and guard, then check the upload without sending it
//
// The first `wrangler deploy` asks Cloudflare for the address (https://reactportfolio.<account>.workers.dev,
// or a custom domain later). Put it here, so links, previews and the sitemap point at it.

import { spawnSync } from "node:child_process";

const CLOUDFLARE_SITE_URL = null; // e.g. "https://reactportfolio.<account>.workers.dev/"

const dryRun = process.argv.includes("--dry-run");
const siteUrl = process.env.SITE_URL || CLOUDFLARE_SITE_URL;
if (!siteUrl) {
  console.error(
    "deploy:cloudflare: no Cloudflare address yet. Set CLOUDFLARE_SITE_URL in scripts/deploy-cloudflare.mjs " +
      "(or SITE_URL for one run). Without it the site would be built for GitHub Pages' /reactportfolio path.",
  );
  process.exit(2);
}

const env = { ...process.env, SITE_URL: siteUrl };
function run(label, args) {
  console.log(`\n> ${label}`);
  const r = spawnSync(process.execPath, args, { stdio: "inherit", env });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

run(`next build (SITE_URL=${siteUrl})`, ["node_modules/next/dist/bin/next", "build"]);
// A dry run is a check, not a deploy, so it doesn't require the private blocklist.
run("deploy guard", ["scripts/deploy-guard.mjs", "out", ...(dryRun ? [] : ["--deploy"])]);
run(`wrangler deploy${dryRun ? " --dry-run" : ""}`, [
  "node_modules/wrangler/bin/wrangler.js",
  "deploy",
  ...(dryRun ? ["--dry-run"] : []),
]);

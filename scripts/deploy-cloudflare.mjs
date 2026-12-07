#!/usr/bin/env node
// Deploy to Cloudflare (ADR 0005): build the site, run the full deploy guard
// (private names included, so this runs on Jin's machine, where .deploy-guard-blocklist lives),
// then upload out/ with wrangler.
//
//   npm run deploy             build, guard, deploy
//   npm run deploy -- --dry-run  build and guard, then check the upload without sending it
//
// The site's address is DEFAULT_SITE_URL in src/content/site.ts (and the guard's copy of it). For a
// custom domain later, change it there, or set SITE_URL for one run.

import { spawnSync } from "node:child_process";

const dryRun = process.argv.includes("--dry-run");
function run(label, args) {
  console.log(`\n> ${label}`);
  const r = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

run("next build", ["node_modules/next/dist/bin/next", "build"]);
// A dry run is a check, not a deploy, so it doesn't require the private blocklist.
run("deploy guard", ["scripts/deploy-guard.mjs", "out", ...(dryRun ? [] : ["--deploy"])]);
run(`wrangler deploy${dryRun ? " --dry-run" : ""}`, [
  "node_modules/wrangler/bin/wrangler.js",
  "deploy",
  ...(dryRun ? ["--dry-run"] : []),
]);

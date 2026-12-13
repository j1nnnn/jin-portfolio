#!/usr/bin/env node
// Deploy to Cloudflare (ADR 0005): build the site, run the full deploy guard
// (private names included, so this runs on Jin's machine, where .deploy-guard-blocklist lives),
// then upload out/ with wrangler.
//
//   npm run deploy             build, guard, deploy
//   npm run deploy -- --dry-run  build and guard, then check the upload without sending it
//   npm run deploy -- --preview <name>  build and guard, then upload a version that isn't live, at
//                                       https://<name>-jin-portfolio.<account>.workers.dev (to measure a change)
//
// The site's address is DEFAULT_SITE_URL in src/content/site.ts (and the guard's copy of it). For a
// custom domain later, change it there, or set SITE_URL for one run.

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const dryRun = process.argv.includes("--dry-run");
const previewAt = process.argv.indexOf("--preview");
const preview = previewAt === -1 ? null : process.argv[previewAt + 1];
if (previewAt !== -1 && !/^[a-z0-9-]+$/.test(preview ?? "")) {
  console.error("--preview needs a name of lowercase letters, digits and dashes");
  process.exit(1);
}
// Preview addresses are off between measurements (wrangler.jsonc says why); an upload would have none.
if (preview && !/"preview_urls":\s*true/.test(readFileSync("wrangler.jsonc", "utf8"))) {
  console.error('--preview needs "preview_urls": true in wrangler.jsonc. Turning it on serves every past preview again.');
  process.exit(1);
}
function run(label, args) {
  console.log(`
> ${label}`);
  const r = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

run("next build", ["node_modules/next/dist/bin/next", "build"]);
// A dry run is a check, not a deploy, so it doesn't require the private blocklist. A preview is public.
run("deploy guard", ["scripts/deploy-guard.mjs", "out", ...(dryRun ? [] : ["--deploy"])]);
if (preview) {
  // A version with its own address; the live site keeps serving the deployed one.
  run(`wrangler versions upload --preview-alias ${preview}`, [
    "node_modules/wrangler/bin/wrangler.js",
    "versions",
    "upload",
    "--preview-alias",
    preview,
    ...(dryRun ? ["--dry-run"] : []),
  ]);
} else {
  run(`wrangler deploy${dryRun ? " --dry-run" : ""}`, [
    "node_modules/wrangler/bin/wrangler.js",
    "deploy",
    ...(dryRun ? ["--dry-run"] : []),
  ]);
}

# 5. Host on Cloudflare (Workers static assets)

Date: 2026-12-07
Status: accepted

## Context

The site is a static export (ADR 0001) on GitHub Pages at `j1nnnn.github.io/reactportfolio`. GitHub Pages can't send response headers, so framing isn't blocked, and the `/reactportfolio` base path exists only because of that address. Jin weighed Vercel and Cloudflare. Nothing on the site needs a server. Cloudflare serves static files free with no bandwidth cap and no non-commercial clause (Vercel's free Hobby plan has one), and it reads a `_headers` file.

## Decision

- Serve `out/` with Cloudflare Workers static assets (`wrangler.jsonc`), with no Worker code. Cloudflare now points new projects there rather than at Pages.
- The build's `SITE_URL` sets where the site lives: the origin and the base path both come from it (`src/content/site.ts`, `next.config.ts`, `scripts/deploy-guard.mjs`). With no `SITE_URL` it is still GitHub Pages, so `npm run deploy` is unchanged.
- `npm run deploy:cloudflare` builds for the Cloudflare address, runs the full deploy guard, and uploads with wrangler. It runs on Jin's machine, not in Cloudflare's Git builds, because the guard's private-name list (`.deploy-guard-blocklist`) is never committed.
- `public/_headers` refuses framing (`frame-ancestors 'none'`, `X-Frame-Options`) and adds `nosniff` and a referrer policy. The CSP stays in the meta tag.

## Consequences

- Both hosts work from one codebase while the move happens. GitHub Pages serves `_headers` as a plain file, which does no harm.
- The Cloudflare address goes in `CLOUDFLARE_SITE_URL` in `scripts/deploy-cloudflare.mjs`. A custom domain later means changing that address only.
- Automatic deploys and per-PR previews would need the blocklist as a build secret. Not done.

## Update 2026-12-07: GitHub Pages only forwards

The site is live at https://reactportfolio.jinnnn-dev.workers.dev. The `gh-pages` branch now holds only forwarding pages, made by `scripts/github-pages-redirect.mjs` from a Cloudflare build's sitemap. Each page sits at its old path and sends visitors to the same page on Cloudflare. `404.html` forwards every other old path (the résumé, preview images, later pages). `npm run deploy` deploys to Cloudflare, so the full site can't be republished to GitHub Pages by accident. `npm run deploy:github-redirect` refreshes the forwarding pages. Switching GitHub Pages off would break every old link, so it stays on while those links are still around.

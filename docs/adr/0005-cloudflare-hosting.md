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
- The Cloudflare address is the default (`DEFAULT_SITE_URL` in `src/content/site.ts`, mirrored in the deploy guard), so a plain build targets it. A custom domain later means changing that address only.
- Automatic deploys and per-PR previews would need the blocklist as a build secret. Not done.

## Update 2026-12-07: GitHub Pages is off

The site is live at https://reactportfolio.jinnnn-dev.workers.dev. `npm run deploy` deploys to Cloudflare. For a few minutes GitHub Pages served forwarding pages, then Jin had it switched off. A repo with a `gh-pages` branch can't switch Pages off any other way, so the branch was deleted. Its history (the forwarding pages and the last full site) is kept in the tag `archive/gh-pages-2026-12-07`, which GitHub doesn't publish. Old `j1nnnn.github.io/reactportfolio` links now return GitHub's 404. The `gh-pages` package is removed.

## Update 2026-12-07: renamed Jin Portfolio

The site is more than a React portfolio now, so Jin had it renamed `jin-portfolio`: the GitHub repo (`j1nnnn/jin-portfolio`), the Worker and so the address (https://jin-portfolio.jinnnn-dev.workers.dev), the package and the local folder. The old Worker name, `reactportfolio`, now runs `redirect/old-address.mjs`, which sends every request to the same page on the new address with a 301, so links already handed out (résumés sent with applications) keep working. Deploy it with `npx wrangler deploy --config redirect/wrangler.jsonc`; it only changes if the address does. The résumé PDF's portfolio link was rewritten in place to the new address.

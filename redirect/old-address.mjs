// The old address, reactportfolio.jinnnn-dev.workers.dev, from before the site was renamed Jin Portfolio.
// Every request is sent to the same page on the new address, so links already handed out keep working.
// Deploy: npx wrangler deploy --config redirect/wrangler.jsonc
export const NEW_SITE = "https://jin-portfolio.jinnnn-dev.workers.dev/";

export default {
  fetch(request) {
    const from = new URL(request.url);
    const to = new URL(from.pathname + from.search, NEW_SITE);
    return Response.redirect(to.href, 301);
  },
};

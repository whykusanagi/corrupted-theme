/**
 * Cloudflare Worker — corrupted-theme example site
 *
 * Static matches get security headers from _headers. Worker responses use
 * the same policy. Static asset serving and .html-extension stripping are
 * handled by the ASSETS binding per wrangler.jsonc. Missing assets use the
 * packaged error page, while retaining a real HTTP 404 status.
 *
 * Deployed to: https://corrupted.whykusanagi.xyz
 */

import { SECURITY_HEADERS } from './headers.js';

export default {
  async fetch(request, env, ctx) {
    let assetResponse = await env.ASSETS.fetch(request);

    // This deployment serves the repository root as assets, but the published
    // error pages live under errors/. The binding's 404-page mode only looks
    // for a root 404.html, so serve our packaged page explicitly on misses.
    // Do not fetch the fallback again when it is itself missing.
    if (assetResponse.status === 404 && new URL(request.url).pathname !== '/errors/404.html') {
      const errorUrl = new URL('/errors/404.html', request.url);
      const errorPage = await env.ASSETS.fetch(new Request(errorUrl));
      if (errorPage.ok) {
        assetResponse = new Response(errorPage.body, {
          status: 404,
          headers: errorPage.headers,
        });
      }
    }

    // Copy headers and add security headers on top. Preserve original
    // content-type, cache-control, etc. from ASSETS binding.
    const headers = new Headers(assetResponse.headers);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      headers.set(name, value);
    }

    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  },
};

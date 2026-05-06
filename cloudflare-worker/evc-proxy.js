/**
 * EVC API Proxy — Cloudflare Worker
 *
 * Purpose: forwards requests from your app server to evc.de.
 * Your production server's network cannot reach evc.de directly
 * (gets HTML / 5-min hangs), so we route through Cloudflare's network.
 *
 * Deploy:
 *   1. Cloudflare Dashboard → Workers & Pages → Create → Worker
 *   2. Paste this file's contents, click "Save and Deploy"
 *   3. Settings → Variables → Add a variable named PROXY_SECRET
 *      (a long random string — generate one and keep it private)
 *   4. Copy your Worker URL (e.g. https://evc-proxy.<you>.workers.dev)
 *   5. In your app's Replit Secrets, set:
 *        EVC_API_BASE   = https://evc-proxy.<you>.workers.dev/services/api_resellercredits2.asp
 *        EVC_PROXY_SECRET = <same string as PROXY_SECRET above>
 *   6. Redeploy your app.
 */

const UPSTREAM = "https://evc.de";
const ALLOWED_PATH = "/services/api_resellercredits2.asp";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== ALLOWED_PATH) {
      return new Response("Not found", { status: 404 });
    }

    const expected = env.PROXY_SECRET;
    if (!expected) {
      return new Response("Proxy not configured", { status: 500 });
    }
    const provided = request.headers.get("x-proxy-auth");
    if (provided !== expected) {
      return new Response("Forbidden", { status: 403 });
    }

    const upstreamUrl = `${UPSTREAM}${url.pathname}${url.search}`;

    try {
      const upstreamResp = await fetch(upstreamUrl, {
        method: "GET",
        headers: { Accept: "application/json" },
        cf: { cacheTtl: 0, cacheEverything: false },
      });

      const body = await upstreamResp.text();
      return new Response(body, {
        status: upstreamResp.status,
        headers: {
          "content-type": upstreamResp.headers.get("content-type") || "text/plain",
          "x-proxy-upstream-status": String(upstreamResp.status),
        },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({
          success: false,
          status: "FAIL",
          message: `Proxy upstream error: ${err && err.message ? err.message : String(err)}`,
        }),
        { status: 502, headers: { "content-type": "application/json" } }
      );
    }
  },
};

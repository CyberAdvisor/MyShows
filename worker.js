// Serves myshows.fyi from the static files listed in .assetsignore, and
// sends www.myshows.fyi to myshows.fyi. Every response gets the security
// headers below.
//
// Content security policy: the pages' inline scripts are allowed only by
// their SHA-256 hashes, kept in csp-hashes.json (npm run csp writes it, and
// npm test fails if it is out of date). Inline styles are allowed because
// the app sets style attributes. Outside hosts: TVmaze (show data and
// images), GitHub (optional sync), GoatCounter (visit counts; its count.js
// is served from this site) and the Ko-fi button image. Cloudflare's
// Insights script (static.cloudflareinsights.com) is not allowed, on
// purpose: its console error is expected.
import cspHashes from "./csp-hashes.json";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' " + cspHashes.script.map((h) => `'${h}'`).join(" "),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://static.tvmaze.com https://myshowsfyi.goatcounter.com https://storage.ko-fi.com",
  "connect-src 'self' https://api.tvmaze.com https://api.github.com https://gist.githubusercontent.com https://myshowsfyi.goatcounter.com",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join("; ");

const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Content-Security-Policy": CONTENT_SECURITY_POLICY,
};

function withSecurityHeaders(response) {
  const secured = new Response(response.body, response);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    secured.headers.set(name, value);
  }
  return secured;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.myshows.fyi") {
      url.hostname = "myshows.fyi";
      return withSecurityHeaders(Response.redirect(url.toString(), 301));
    }
    return withSecurityHeaders(await env.ASSETS.fetch(request));
  },
};

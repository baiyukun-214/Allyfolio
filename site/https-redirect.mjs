/** Marketing site only: permanent redirect from HTTP to HTTPS. Does not apply to app.allyfolio.com (Caddy). */
export function requestIsHttp(request) {
  const url = new URL(request.url);
  const visitor = request.headers.get('CF-Visitor');
  if (visitor) {
    try {
      const scheme = JSON.parse(visitor)?.scheme;
      if (scheme === 'http' || scheme === 'https') return scheme === 'http';
    } catch { /* fall through */ }
  }
  const xfp = (request.headers.get('X-Forwarded-Proto') || '').split(',')[0].trim();
  if (xfp === 'http' || xfp === 'https') return xfp === 'http';
  return url.protocol === 'http:';
}

/** Strip trailing slash and .html so typo / old paths still match. */
export function normalizePath(pathname) {
  return pathname.replace(/\/$/, '').replace(/\.html$/, '');
}

/** Typo / old URLs → their canonical path (same origin). */
export function canonicalPath(pathname) {
  const path = normalizePath(pathname);
  if (path === '/de/dpa') return '/de/avv';
  if (path === '/sitemap.xml') return '/sitemap-index.xml';
  if (path === '/de/blog/why-accessibility-overlays-dont-work') return '/de/blog/warum-overlays-nicht-funktionieren';
  return null;
}

/** Kept for existing tests. */
export function dpaPathToAvv(pathname) {
  return normalizePath(pathname) === '/de/dpa';
}

function isDePath(pathname) {
  return /^\/de(\/|$)/.test(pathname);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const dest = canonicalPath(url.pathname);
    if (dest) {
      url.protocol = 'https:';
      url.pathname = dest;
      url.hash = '';
      return Response.redirect(url.toString(), 301);
    }
    const http = requestIsHttp(request);
    if (http) {
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && isDePath(url.pathname) && normalizePath(url.pathname) !== '/de/404') {
      const nfUrl = new URL('/de/404', url);
      const page = await env.ASSETS.fetch(new Request(nfUrl, request));
      return new Response(page.body, { status: 404, statusText: 'Not Found', headers: page.headers });
    }
    return res;
  },
};

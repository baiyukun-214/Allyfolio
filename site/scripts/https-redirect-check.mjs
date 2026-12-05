#!/usr/bin/env node
import assert from 'node:assert/strict';
import worker, { requestIsHttp, canonicalPath } from '../https-redirect.mjs';

const asset = new Response('asset-ok', { status: 200, headers: { 'content-type': 'text/plain' } });
const env = { ASSETS: { fetch: async () => asset.clone() } };

const httpReq = new Request('http://allyfolio.com/pricing?x=1', { method: 'HEAD' });
assert.equal(requestIsHttp(httpReq), true);
const redir = await worker.fetch(httpReq, env);
assert.equal(redir.status, 301);
assert.equal(redir.headers.get('location'), 'https://allyfolio.com/pricing?x=1');

const httpsReq = new Request('https://allyfolio.com/', { method: 'GET' });
assert.equal(requestIsHttp(httpsReq), false);
const ok = await worker.fetch(httpsReq, env);
assert.equal(ok.status, 200);
assert.equal(await ok.text(), 'asset-ok');

const protoHttp = new Request('https://allyfolio.com/de', { headers: { 'X-Forwarded-Proto': 'http' } });
assert.equal(requestIsHttp(protoHttp), true);
const redir2 = await worker.fetch(protoHttp, env);
assert.equal(redir2.status, 301);
assert.equal(redir2.headers.get('location'), 'https://allyfolio.com/de');

const cfHttp = new Request('https://www.allyfolio.com/', { headers: { 'CF-Visitor': '{"scheme":"http"}' } });
assert.equal(requestIsHttp(cfHttp), true);
const redir3 = await worker.fetch(cfHttp, env);
assert.equal(redir3.status, 301);
assert.equal(redir3.headers.get('location'), 'https://www.allyfolio.com/');

const cfHttps = new Request('http://allyfolio.com/', { headers: { 'CF-Visitor': '{"scheme":"https"}' } });
assert.equal(requestIsHttp(cfHttps), false);

// /de/dpa must be a real HTTP 301 to the canonical German AVV (not a 200 + meta refresh).
for (const path of ['/de/dpa', '/de/dpa/', '/de/dpa.html']) {
  const httpsDpa = new Request('https://allyfolio.com' + path, { method: 'GET' });
  const dpaRedir = await worker.fetch(httpsDpa, env);
  assert.equal(dpaRedir.status, 301, path + ' https status');
  assert.equal(dpaRedir.headers.get('location'), 'https://allyfolio.com/de/avv', path + ' https location');
}
const httpDpa = new Request('http://allyfolio.com/de/dpa?x=1', { method: 'HEAD' });
const httpDpaRedir = await worker.fetch(httpDpa, env);
assert.equal(httpDpaRedir.status, 301);
assert.equal(httpDpaRedir.headers.get('location'), 'https://allyfolio.com/de/avv?x=1');

// /sitemap.xml → existing sitemap-index.xml (do not invent a replacement sitemap).
assert.equal(canonicalPath('/sitemap.xml'), '/sitemap-index.xml');
assert.equal(canonicalPath('/sitemap.xml/'), '/sitemap-index.xml');
for (const path of ['/sitemap.xml', '/sitemap.xml/']) {
  const r = await worker.fetch(new Request('https://allyfolio.com' + path), env);
  assert.equal(r.status, 301, path + ' status');
  assert.equal(r.headers.get('location'), 'https://allyfolio.com/sitemap-index.xml', path + ' location');
}
const httpSm = await worker.fetch(new Request('http://allyfolio.com/sitemap.xml?x=1', { method: 'HEAD' }), env);
assert.equal(httpSm.status, 301);
assert.equal(httpSm.headers.get('location'), 'https://allyfolio.com/sitemap-index.xml?x=1');
const indexOk = await worker.fetch(new Request('https://allyfolio.com/sitemap-index.xml'), env);
assert.equal(indexOk.status, 200);
assert.equal(await indexOk.text(), 'asset-ok');

// English-slug German overlay post → canonical German slug.
assert.equal(canonicalPath('/de/blog/why-accessibility-overlays-dont-work'), '/de/blog/warum-overlays-nicht-funktionieren');
for (const path of ['/de/blog/why-accessibility-overlays-dont-work', '/de/blog/why-accessibility-overlays-dont-work/']) {
  const r = await worker.fetch(new Request('https://allyfolio.com' + path), env);
  assert.equal(r.status, 301, path + ' status');
  assert.equal(r.headers.get('location'), 'https://allyfolio.com/de/blog/warum-overlays-nicht-funktionieren', path + ' location');
}

// Unknown /de/* paths get the German 404 page with HTTP 404; English unknowns stay on the English 404 body.
const de404 = new Response('<html lang="de">DE404</html>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
const en404 = new Response('<html lang="en">EN404</html>', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } });
const deAvv = new Response('AVV-OK', { status: 200, headers: { 'content-type': 'text/html' } });
const env404 = {
  ASSETS: {
    fetch: async (req) => {
      const p = new URL(req.url).pathname.replace(/\/$/, '').replace(/\.html$/, '');
      if (p === '/de/404') return de404.clone();
      if (p === '/de/avv') return deAvv.clone();
      return en404.clone();
    },
  },
};
for (const path of ['/de/accessibility', '/de/about', '/de/about/']) {
  const r = await worker.fetch(new Request('https://allyfolio.com' + path), env404);
  assert.equal(r.status, 404, path + ' must stay 404');
  const body = await r.text();
  assert.match(body, /DE404/, path + ' body');
  assert.doesNotMatch(body, /EN404/, path + ' must not be English 404 chrome');
}
const enUnknown = await worker.fetch(new Request('https://allyfolio.com/this-page-does-not-exist'), env404);
assert.equal(enUnknown.status, 404);
assert.match(await enUnknown.text(), /EN404/);
const realDe = await worker.fetch(new Request('https://allyfolio.com/de/avv'), env404);
assert.equal(realDe.status, 200);
assert.equal(await realDe.text(), 'AVV-OK');

console.log('https-redirect-check: HTTP→HTTPS 301; /de/dpa→/de/avv; /sitemap.xml→/sitemap-index.xml; overlay slug 301; German /de 404 chrome');

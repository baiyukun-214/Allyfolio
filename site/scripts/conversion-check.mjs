#!/usr/bin/env node
// After `astro build`: P0 conversion pages, sample PDFs, Agency card, FreeScan CTAs, DE nav (EN) labels, privacy copy.
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', 'dist');
const fail = (msg) => { console.error(msg); process.exit(1); };
const html = (rel) => {
  const p = resolve(root, rel);
  if (!existsSync(p)) fail(`missing ${rel} — run astro build first`);
  return readFileSync(p, 'utf8');
};
const must = (body, re, label) => { if (!re.test(body)) fail(`${label}: /${re.source}/ not found`); };

// Sample PDFs
for (const name of ['allyfolio-beispielbericht-de.pdf', 'allyfolio-whitelabel-beispielbericht-de.pdf']) {
  const p = resolve(root, 'samples', name);
  if (!existsSync(p)) fail(`missing /samples/${name}`);
  const buf = readFileSync(p);
  const st = statSync(p);
  if (!buf.subarray(0, 5).equals(Buffer.from('%PDF-'))) fail(`${name}: not a PDF`);
  if (st.size < 10_000) fail(`${name}: too small (${st.size})`);
}
// Agency landing
const agency = html('de/fuer-agenturen.html');
must(agency, /lang="de"/, 'agency lang');
must(agency, /Für Agenturen|Barrierefreiheits-Monitoring für Agenturen/, 'agency heading');
must(agency, /99\s*€|€99|99 €/, 'agency price');
must(agency, /zzgl\.\s*MwSt/, 'agency VAT');
must(agency, /Paddle/, 'agency MoR');
must(agency, /30/, 'agency refund window');
must(agency, /\/samples\/allyfolio-beispielbericht-de\.pdf/, 'std sample link');
must(agency, /\/samples\/allyfolio-whitelabel-beispielbericht-de\.pdf/, 'wl sample link');
must(agency, /signup\?lang=de(?:&amp;|&)plan=agency/, 'agency signup CTA');
must(agency, /57\s*%/, '57% caveat');
if (/zertifiziert|garantiert|rechtssicher|manipulationssicher|demnächst|bald verfügbar|kostenlose Testphase|free trial/i.test(agency)) {
  fail('agency page: forbidden wording');
}

// DE features + blog
must(html('de/features.html'), /lang="de"/, 'de features lang');
must(html('de/features.html'), /Funktionen/, 'de features copy');
must(html('de/blog.html'), /lang="de"/, 'de blog lang');

// Sitemap: new DE paths in, /zh out
const smFiles = readdirSync(root).filter((f) => f.startsWith('sitemap') && f.endsWith('.xml'));
const sitemap = smFiles.map((f) => readFileSync(resolve(root, f), 'utf8')).join('\n');
for (const path of ['/de/fuer-agenturen', '/de/features', '/de/blog', '/samples/allyfolio-beispielbericht-de.pdf']) {
  // PDFs may or may not be in sitemap (static public files sometimes omitted). Pages must be listed.
  if (path.startsWith('/samples')) continue;
  if (!sitemap.includes(`https://allyfolio.com${path}`)) fail(`sitemap missing ${path}`);
}
if (/https:\/\/allyfolio\.com\/zh(\/|"|$)/.test(sitemap)) fail('sitemap must not list /zh');

// Home Agency card: first four features include white-label + workspaces; For Agencies badge
const enHome = html('index.html');
const deHome = html('de.html');
const cardFeat = (html, label, wl, ws, badge) => {
  const idx = html.indexOf('>' + label + '<');
  if (idx < 0) fail(`home: ${label} card heading not found`);
  const slice = html.slice(idx, idx + 4000);
  const lis = [...slice.matchAll(/<li[^>]*>[\s\S]*?<\/li>/g)].slice(0, 4).map((m) => m[0]);
  const blob = lis.join('\n');
  if (!blob.includes(wl)) fail(`home ${label}: white-label missing from first 4 features: ${blob}`);
  if (!blob.includes(ws)) fail(`home ${label}: workspaces missing from first 4 features: ${blob}`);
  if (!html.includes(badge)) fail(`home: missing badge ${badge}`);
};
cardFeat(enHome, 'Agency', 'White-label', 'Client workspaces', 'For Agencies');
cardFeat(deHome, 'Agency', 'White-Label-Berichte im Agentur-Branding', 'Kunden-Arbeitsbereiche', 'Für Agenturen');

// DE header: English-only destinations marked (EN)
const deNav = deHome;
if (!/\(EN\)/.test(deNav)) fail('de home: expected (EN) marks on English-only nav links');
must(deNav, /Ratgeber\s*\(EN\)|Über uns\s*\(EN\)/, 'de nav English-only label');
if (/href="[^"]*\/de\/about"/.test(deNav)) fail('de nav must not invent /de/about');
must(deNav, /fuer-agenturen/, 'de nav agencies link');

// FreeScan dual CTAs (built HTML default hrefs; JS fills site= after a scan)
const enScan = html('free-scan.html');
const deScan = html('de/free-scan.html');
must(enScan, /plan=starter/, 'en freescan starter plan');
must(enScan, /plan=oneoff/, 'en freescan one-off plan');
must(enScan, /€19\/mo/, 'en freescan starter price');
must(enScan, /€49/, 'en freescan one-off price');
must(deScan, /plan=starter/, 'de freescan starter plan');
must(deScan, /plan=oneoff/, 'de freescan one-off plan');
must(deScan, /19\s*€\/Monat|€19\/Monat|19 €\/Monat/, 'de freescan starter price');

// Privacy: no "tell you about the launch and early-bird"
const enPriv = html('privacy.html');
const dePriv = html('de/privacy.html');
if (/tell you about the launch and early-bird/i.test(enPriv)) fail('en privacy still describes launch waitlist collection');
if (/über den Start und Frühbucherpreise zu informieren/.test(dePriv)) fail('de privacy still describes launch waitlist collection');
must(enPriv, /historical record|no longer collect new waitlist/i, 'en privacy historical waitlist');
must(dePriv, /historischen Eintrags|keine neuen Wartelisten/i, 'de privacy historical waitlist');

console.log('conversion-check: agency landing, PDFs, plans, FreeScan CTAs, DE nav, privacy, sitemap OK');

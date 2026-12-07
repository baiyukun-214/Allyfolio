#!/usr/bin/env node
// After `astro build`: P0 conversion pages, sample PDFs, Agency card, FreeScan CTAs, DE nav (EN) labels, privacy copy.
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..', 'dist');
const checkout = process.env.PUBLIC_APP_LIVE !== 'false' && process.env.PUBLIC_CHECKOUT_ENABLED !== 'false';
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
must(agency, /inkl\.\s*MwSt/, 'agency VAT');
must(agency, /Paddle/, 'agency MoR');
must(agency, /30/, 'agency refund window');
must(agency, /\/samples\/allyfolio-beispielbericht-de\.pdf/, 'std sample link');
must(agency, /\/samples\/allyfolio-whitelabel-beispielbericht-de\.pdf/, 'wl sample link');
if (checkout) {
  must(agency, /signup\?lang=de(?:&amp;|&)plan=agency/, 'agency signup CTA');
  if (/Bezahlte Tarife sind noch nicht verfügbar/.test(agency)) fail('agency page: stale checkout-closed copy');
} else {
  if (/plan=agency/.test(agency)) fail('agency page: must not carry ?plan=agency when checkout is closed');
  must(agency, /Bezahlte Tarife sind noch nicht verfügbar/, 'agency checkout-closed notice');
}
must(agency, /57\s*%/, '57% caveat');
if (/zertifiziert|garantiert|rechtssicher|manipulationssicher|demnächst|bald verfügbar|kostenlose Testphase|free trial/i.test(agency)) {
  fail('agency page: forbidden wording');
}

// DE features + blog
must(html('de/features.html'), /lang="de"/, 'de features lang');
must(html('de/features.html'), /Funktionen/, 'de features copy');
must(html('de/blog.html'), /lang="de"/, 'de blog lang');
must(html('de/blog.html'), /warum-overlays-nicht-funktionieren/, 'de blog index lists overlay post');
const deOverlay = html('de/blog/warum-overlays-nicht-funktionieren.html');
must(deOverlay, /lang="de"/, 'de overlay post lang');
must(deOverlay, /keine Rechtsberatung/, 'de overlay post disclaimer');
must(deOverlay, /\/blog\/why-accessibility-overlays-dont-work/, 'de overlay post language/hreflang pair');
if (/zertifiziert|garantiert|rechtssicher|manipulationssicher|demnächst|bald verfügbar|kostenlose Testphase|free trial|100\s*%/i.test(deOverlay)) {
  fail('de overlay post: forbidden wording');
}
const de404 = html('de/404.html');
must(de404, /lang="de"/, 'de 404 lang');
must(de404, /Seite nicht gefunden/, 'de 404 title copy');
must(html('404.html'), /lang="en"/, 'en 404 lang stays English');
for (const [rel, label] of [['index.html', 'en home'], ['de.html', 'de home']]) {
  const body = html(rel);
  if (/id="waitlist-form"|\/api\/waitlist/.test(body)) fail(`${label}: leftover waitlist form or /api/waitlist`);
}

// Sitemap: new DE paths in, /zh out
const smFiles = readdirSync(root).filter((f) => f.startsWith('sitemap') && f.endsWith('.xml'));
const sitemap = smFiles.map((f) => readFileSync(resolve(root, f), 'utf8')).join('\n');
for (const path of ['/de/fuer-agenturen', '/de/features', '/de/blog', '/de/blog/warum-overlays-nicht-funktionieren', '/de/avv', '/de/bfsg', '/de/bfsg-check', '/de/shopware-barrierefreiheit', '/de/shopify-bfsg', '/de/accessibe-alternative', '/dpa', '/bfsg', '/samples/allyfolio-beispielbericht-de.pdf']) {
  // PDFs may or may not be in sitemap (static public files sometimes omitted). Pages must be listed.
  if (path.startsWith('/samples')) continue;
  if (!sitemap.includes(`https://allyfolio.com${path}`)) fail(`sitemap missing ${path}`);
}
if (/https:\/\/allyfolio\.com\/zh(\/|"|$)/.test(sitemap)) fail('sitemap must not list /zh');
if (sitemap.includes('/de/blog/why-accessibility-overlays-dont-work')) fail('sitemap must not list the redirected English-slug DE overlay URL');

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

if (checkout) {
  if (/Paid plans are not yet available/.test(enHome)) fail('en home: stale checkout-closed copy');
  if (/Bezahlte Tarife sind noch nicht verfügbar/.test(deHome)) fail('de home: stale checkout-closed copy');
  must(enHome, /signup\?lang=en(?:&amp;|&)plan=starter/, 'en home starter CTA');
  must(enHome, /signup\?lang=en(?:&amp;|&)plan=business/, 'en home business CTA');
  must(enHome, /signup\?lang=en(?:&amp;|&)plan=agency/, 'en home agency CTA');
  must(enHome, /signup\?lang=en(?:&amp;|&)plan=oneoff/, 'en home oneoff CTA');
  must(deHome, /signup\?lang=de(?:&amp;|&)plan=starter/, 'de home starter CTA');
}

// DE header: English-only destinations marked (EN)
const deNav = deHome;
if (!/\(EN\)/.test(deNav)) fail('de home: expected (EN) marks on English-only nav links');
must(deNav, /Ratgeber\s*\(EN\)|Über uns\s*\(EN\)/, 'de nav English-only label');
if (/href="[^"]*\/de\/about"/.test(deNav)) fail('de nav must not invent /de/about');
must(deNav, /fuer-agenturen/, 'de nav agencies link');

// FreeScan dual CTAs when checkout is enabled (honest account/waitlist CTA when closed)
const enScan = html('free-scan.html');
const deScan = html('de/free-scan.html');
if (checkout) {
  must(enScan, /plan=starter/, 'en freescan starter plan');
  must(enScan, /plan=oneoff/, 'en freescan one-off plan');
  must(enScan, /€19\/mo/, 'en freescan starter price');
  must(enScan, /€49/, 'en freescan one-off price');
  must(deScan, /plan=starter/, 'de freescan starter plan');
  must(deScan, /plan=oneoff/, 'de freescan one-off plan');
  must(deScan, /19\s*€\/Monat|€19\/Monat|19 €\/Monat/, 'de freescan starter price');
  must(deScan, /Diese Website überwachen — 19 €\/Monat, inkl\. MwSt\./, 'de freescan German starter CTA + VAT');
  if (/this site überwachen/i.test(deScan)) fail('de freescan: English fallback “this site” must not appear in the German CTA');
  must(deScan, /Einmal-Bericht — 49 €, inkl\. MwSt\./, 'de freescan German one-off CTA + VAT');
  must(enScan, /Monitor this site — €19\/mo/, 'en freescan English starter CTA unchanged');
} else {
  if (/id="oneoff-cta"/.test(enScan) || /id="oneoff-cta"/.test(deScan)) fail('freescan: must not render oneoff CTA when checkout is closed');
}

// P1: German AVV + BFSG landing
const BANNED = /compliant|certified|guarantee|konform|zertifiziert|garantiert|rechtssicher|tamper-proof|manipulationssicher|coming soon|demnächst|bald verfügbar|free trial|kostenlos testen|kostenlose Testphase/i;
const avv = html('de/avv.html');
must(avv, /lang="de"/, 'avv lang');
must(avv, /<link rel="canonical" href="https:\/\/allyfolio\.com\/de\/avv"/, 'avv canonical');
must(avv, /<link rel="alternate" hreflang="en" href="https:\/\/allyfolio\.com\/dpa"/, 'avv hreflang en');
must(avv, /<link rel="alternate" hreflang="de" href="https:\/\/allyfolio\.com\/de\/avv"/, 'avv hreflang de');
must(avv, /Auftragsverarbeitungsvertrag/, 'avv title');
must(avv, /Art\.\s*28 DSGVO/, 'avv art 28');
must(avv, /öffentlich erreichbare Webseiten|öffentlich zugänglichen Seiten/, 'avv public pages only');
must(avv, /Hetzner/, 'avv Hetzner');
must(avv, /Cloudflare/, 'avv Cloudflare');
must(avv, /Paddle\.com Market Ltd/, 'avv Paddle MoR');
must(avv, /Merchant of Record/, 'avv MoR wording');
must(avv, /hello@allyfolio\.com/, 'avv signed-copy email');
must(avv, /Resend/, 'avv sub-processor Resend');
if (/ISO\s*27001|SOC\s*2/i.test(avv)) fail('avv must not invent ISO 27001 / SOC 2');
if (BANNED.test(avv)) fail('avv: forbidden wording');

const enDpa = html('dpa.html');
must(enDpa, /<link rel="alternate" hreflang="de" href="https:\/\/allyfolio\.com\/de\/avv"/, 'en dpa hreflang de');
must(enDpa, /<link rel="canonical" href="https:\/\/allyfolio\.com\/dpa"/, 'en dpa canonical');

const dePriv = html('de/privacy.html');
must(dePriv, /href="\/de\/avv"/, 'de privacy links to /de/avv');
if (/href="\/dpa"/.test(dePriv) && !/href="\/de\/avv"/.test(dePriv)) fail('de privacy still points only at English /dpa');

must(agency, /href="\/de\/avv"/, 'agency landing links to /de/avv');

const deFooterNeedles = [html('de.html'), html('de/privacy.html'), agency];
for (const body of deFooterNeedles) {
  if (!/href="\/de\/avv"/.test(body)) fail('German footer missing /de/avv link');
  if (/Auftragsverarbeitungsvertrag \(Englisch\)/.test(body)) fail('German footer still labels AVV as English-only');
}

const bfsg = html('de/bfsg.html');
must(bfsg, /lang="de"/, 'bfsg lang');
must(bfsg, /<link rel="canonical" href="https:\/\/allyfolio\.com\/de\/bfsg"/, 'bfsg canonical');
must(bfsg, /<link rel="alternate" hreflang="en" href="https:\/\/allyfolio\.com\/bfsg"/, 'bfsg hreflang en');
must(bfsg, /<link rel="alternate" hreflang="de" href="https:\/\/allyfolio\.com\/de\/bfsg"/, 'bfsg hreflang de');
must(bfsg, /application\/ld\+json/, 'bfsg FAQ JSON-LD');
must(bfsg, /"@type":"FAQPage"|'@type': 'FAQPage'/, 'bfsg FAQPage type');
must(bfsg, /Barrierefreiheitsstärkungsgesetz/, 'bfsg law name');
must(bfsg, /WCAG 2\.1 AA/, 'bfsg WCAG 2.1 AA');
must(bfsg, /EN 301 549/, 'bfsg EN 301 549');
must(bfsg, /57/, 'bfsg 57% caveat');
must(bfsg, /Overlay/, 'bfsg overlay section');
must(bfsg, /\/de\/free-scan/, 'bfsg free-scan CTA');
must(bfsg, /\/de\/fuer-agenturen/, 'bfsg agencies CTA');
must(bfsg, /\/samples\/allyfolio-beispielbericht-de\.pdf/, 'bfsg std sample');
must(bfsg, /\/samples\/allyfolio-whitelabel-beispielbericht-de\.pdf/, 'bfsg wl sample');
must(bfsg, /Agency-Tarif/, 'bfsg agency tariff label');
must(bfsg, /99\s*€|99&nbsp;€|€99/, 'bfsg agency price');
must(bfsg, /inkl\.\s*MwSt/, 'bfsg VAT');
if (BANNED.test(bfsg)) fail('bfsg: forbidden wording');

const enBfsg = html('bfsg.html');
must(enBfsg, /<link rel="alternate" hreflang="de" href="https:\/\/allyfolio\.com\/de\/bfsg"/, 'en bfsg hreflang de');

// sitemap alternates for DPA ↔ AVV
if (!/https:\/\/allyfolio\.com\/de\/avv/.test(sitemap) || !/https:\/\/allyfolio\.com\/dpa/.test(sitemap)) {
  fail('sitemap missing DPA/AVV urls (should already be checked above)');
}


// Privacy: no "tell you about the launch and early-bird"
const enPriv = html('privacy.html');
if (/tell you about the launch and early-bird/i.test(enPriv)) fail('en privacy still describes launch waitlist collection');
if (/über den Start und Frühbucherpreise zu informieren/.test(dePriv)) fail('de privacy still describes launch waitlist collection');
must(enPriv, /historical record|no longer collect new waitlist/i, 'en privacy historical waitlist');
must(dePriv, /historischen Eintrags|keine neuen Wartelisten/i, 'de privacy historical waitlist');


// P1: four German commercial-intent SEO landings (DE-only)
const GUIDES = [
  ['de/bfsg-check.html', 'BFSG-Check', /19\s*€|19&nbsp;€/, /49/, /99/],
  ['de/shopware-barrierefreiheit.html', 'Shopware 6', /Plugin|Theme/, /Agency-Tarif/],
  ['de/shopify-bfsg.html', 'Shopify', /Checkout/, /bestätigten Host/],
  ['de/accessibe-alternative.html', 'Overlay', /accessiBe/, /Hetzner/],
];
for (const [file, needle, ...res] of GUIDES) {
  const body = html(file);
  const path = '/' + file.replace(/\.html$/, '');
  must(body, /lang="de"/, `${file} lang`);
  must(body, new RegExp(`<link rel="canonical" href="https://allyfolio\\.com${path.replaceAll('/', '\\/')}"`), `${file} canonical`);
  must(body, new RegExp(`<link rel="alternate" hreflang="de" href="https://allyfolio\\.com${path.replaceAll('/', '\\/')}"`), `${file} hreflang de`);
  must(body, new RegExp(`<link rel="alternate" hreflang="x-default" href="https://allyfolio\\.com${path.replaceAll('/', '\\/')}"`), `${file} x-default self`);
  if (/hreflang="en" href="https:\/\/allyfolio\.com\/(?:bfsg-check|shopware-barrierefreiheit|shopify-bfsg|accessibe-alternative)"/.test(body)) {
    fail(`${file} must not invent an English twin URL`);
  }
  must(body, /application\/ld\+json/, `${file} FAQ JSON-LD`);
  must(body, /"@type":"FAQPage"/, `${file} FAQPage`);
  must(body, new RegExp(needle), `${file} heading/topic`);
  must(body, /\/de\/free-scan/, `${file} free-scan CTA`);
  must(body, /\/de\/fuer-agenturen/, `${file} agencies link`);
  must(body, /\/de\/bfsg/, `${file} BFSG link`);
  must(body, /\/de\/avv/, `${file} AVV link`);
  must(body, /\/samples\/allyfolio-beispielbericht-de\.pdf/, `${file} std PDF`);
  must(body, /\/samples\/allyfolio-whitelabel-beispielbericht-de\.pdf/, `${file} wl PDF`);
  must(body, /Agency-Tarif/, `${file} Agency-Tarif label`);
  must(body, /inkl\.\s*MwSt/, `${file} VAT`);
  for (const re of res) must(body, re, `${file} ${re}`);
  if (BANNED.test(body)) fail(`${file}: forbidden wording`);
}

const bfsgCheck = html('de/bfsg-check.html');
must(bfsgCheck, /id="scan-form"/, 'bfsg-check embeds free-scan form');
must(bfsgCheck, /id="scan-url"/, 'bfsg-check form has URL field');
must(bfsgCheck, /id="scan-submit"/, 'bfsg-check form is submittable');
must(bfsgCheck, /Kostenlos &amp; unverbindlich|Kostenlos & unverbindlich/, 'bfsg-check limits: kostenlos & unverbindlich');
must(bfsgCheck, /nur eine öffentlich erreichbare Seite/, 'bfsg-check limits: one public page');
must(bfsgCheck, /höchstens fünf Mal pro Stunde/, 'bfsg-check limits: 5 per hour');
must(bfsgCheck, /kein kostenloses Probeabo/, 'bfsg-check limits: not a free trial');
must(bfsgCheck, /kein vollständiges Audit der gesamten Website/, 'bfsg-check limits: not a full-site audit');
if (checkout) {
  must(bfsgCheck, /plan=starter/, 'bfsg-check starter plan link');
  must(bfsgCheck, /plan=oneoff/, 'bfsg-check one-off plan link');
  must(bfsgCheck, /Diese Website überwachen — 19 €\/Monat, inkl\. MwSt\./, 'bfsg-check German starter CTA + VAT');
}
// Form must be in the hero, before the legal-disclaimer / article body (not only a jump to /de/free-scan).
{
  const formAt = bfsgCheck.search(/id="scan-form"/);
  const bodyAt = bfsgCheck.search(/Keine Rechtsberatung/);
  if (formAt < 0 || bodyAt < 0 || formAt > bodyAt) fail('bfsg-check: free-scan form must appear in the hero, before the article');
}
if (/<\/strong>Geprüft/.test(bfsgCheck)) fail('bfsg-check: missing space after </strong> before Geprüft');
must(bfsgCheck, /unverbindlich\.<\/strong> Geprüft|unverbindlich\. Geprüft/, 'bfsg-check limits: space after unverbindlich.');

for (const file of ['de/bfsg.html', 'de/fuer-agenturen.html']) {
  const body = html(file);
  must(body, /Weitere Leitfäden/, `${file} Weitere Leitfäden heading`);
  for (const path of ['/de/bfsg-check', '/de/shopware-barrierefreiheit', '/de/shopify-bfsg', '/de/accessibe-alternative']) {
    if (!body.includes(`href="${path}"`)) fail(`${file} missing link ${path}`);
  }
}

const deEaaPost = html('de/blog/what-the-eaa-means-for-smes.html');
must(deEaaPost, /href="\/de\/blog"/, 'de EAA post back-link href is /de/blog');
must(deEaaPost, /← Alle Beiträge/, 'de EAA post back-link text');
if (/← Alle Beiträge \(Englisch\)/.test(deEaaPost)) fail('de EAA post back-link must not say (Englisch) when href is /de/blog');

const statement = html('accessibility-statement.html');
must(statement, /How we test/, 'statement How we test heading');
must(statement, /English and German public page/, 'statement axe coverage includes German public pages');
must(statement, /internal Chinese pages/, 'statement mentions internal Chinese pages only as tested routes');
if (/every page, in English and Chinese/.test(statement)) fail('statement must not describe only English and Chinese axe coverage');
if (/zoom up to 200%/.test(statement)) fail('statement must not claim a zoom-to-200% test that is not in the suite');
must(statement, /free scan form needs JavaScript/i, 'statement free-scan JS limitation');
if (/waitlist form still submits/i.test(statement) || /waitlist and free scan forms/i.test(statement)) {
  fail('statement must not describe the removed marketing waitlist form');
}
if (BANNED.test(statement)) fail('statement: forbidden wording');

// German marketing prices use "19 €", not English-style "€19"
for (const [file, label] of [['de.html', 'de home'], ['de/pricing.html', 'de pricing'], ['de/fuer-agenturen.html', 'de agencies'], ['de/free-scan.html', 'de freescan'], ['de/bfsg-check.html', 'de bfsg-check']]) {
  const body = html(file);
  if (/€(?:19|39|49|99)/.test(body)) fail(`${label}: German pages must use "19 €" style, not "€19"`);
  must(body, /inkl\.\s*MwSt/, `${label} VAT`);
}
must(html('de.html'), /19\s*€/, 'de home 19 €');
must(html('de/pricing.html'), /19\s*€/, 'de pricing 19 €');
must(html('de/pricing.html'), /39\s*€/, 'de pricing 39 €');
must(html('de/pricing.html'), /99\s*€/, 'de pricing 99 €');
must(html('de/pricing.html'), /49\s*€/, 'de pricing 49 €');
must(html('de/fuer-agenturen.html'), /99\s*€/, 'de agencies 99 €');
must(html('de/free-scan.html'), /19\s*€/, 'de freescan 19 €');
must(html('de/bfsg-check.html'), /19\s*€/, 'de bfsg-check 19 €');
must(html('free-scan.html'), /Monitor this site — €19\/mo/, 'en freescan CTA unchanged');
// FreeScanWidget client script must show API contrastNote on examples (bundled under _astro/).
{
  const chunk = readdirSync(resolve(root, '_astro')).find((f) => f.startsWith('FreeScanWidget') && f.endsWith('.js'));
  if (!chunk) fail('missing FreeScanWidget client script in dist/_astro');
  const js = readFileSync(resolve(root, '_astro', chunk), 'utf8');
  must(js, /\.contrastNote/, 'FreeScanWidget renders contrastNote when present');
}

const deStatement = html('de/accessibility-statement.html');
must(deStatement, /lang="de"/, 'de statement lang');
must(deStatement, /<link rel="canonical" href="https:\/\/allyfolio\.com\/de\/accessibility-statement"/, 'de statement canonical');
must(deStatement, /<link rel="alternate" hreflang="en" href="https:\/\/allyfolio\.com\/accessibility-statement"/, 'de statement hreflang en');
must(deStatement, /<link rel="alternate" hreflang="de" href="https:\/\/allyfolio\.com\/de\/accessibility-statement"/, 'de statement hreflang de');
must(deStatement, /So testen wir/, 'de statement how-we-test heading');
must(deStatement, /öffentlichen Seiten auf Englisch und Deutsch/, 'de statement axe covers DE public pages');
must(deStatement, /internen chinesischen Seiten/, 'de statement internal Chinese pages');
must(deStatement, /kostenlosen Scan benötigt JavaScript/, 'de statement free-scan JS limitation');
if (/Warteliste|waitlist form still submits|zoom up to 200%|auf 200\s*%/i.test(deStatement)) fail('de statement must not mention the waitlist form or a zoom-to-200% test');
if (BANNED.test(deStatement)) fail('de statement: forbidden wording');
must(html('de.html'), /href="\/de\/accessibility-statement"/, 'de footer links to German accessibility statement');
if (/Erklärung zur Barrierefreiheit \(Englisch\)/.test(html('de.html'))) fail('de footer must not still label the statement as English-only');

console.log('conversion-check: agency landing, PDFs, plans, FreeScan CTAs, DE nav, privacy, sitemap, AVV, BFSG, DE guides OK');

/**
 * Generate fictional German sample PDFs for the marketing site (Beispieldaten only).
 * Usage: from app/, `npx tsx scripts/sample-de-reports.ts`
 * Writes to ../site/public/samples/. Never uses real customer data.
 */
process.env.DATABASE_PATH ??= ':memory:';
process.env.WORKER = '0';
process.env.LOG_LEVEL = 'warn';

import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { run } from '../src/db.ts';
import { reportPdf, type Branding } from '../src/lib/report.ts';
import { closeBrowser } from '../src/lib/scanner.ts';

const OUT_DIR = resolve(fileURLToPath(new URL('../../site/public/samples/', import.meta.url)));
const SITE_ID = 'sample-shop-de';
const SCAN_ID = 'sample-scan-de';
const TEAM_ID = 'sample-team-de';
const CLIENT_ID = 'sample-client-de';
const ORIGIN = 'https://shop.example.de';
const NOW = '2026-11-15T10:00:00.000Z';

function seed() {
  run("INSERT INTO teams (id, name, plan, created_at) VALUES (?, 'Nordlicht Digital (Beispieldaten)', 'agency', ?)", TEAM_ID, NOW);
  run("INSERT INTO clients (id, team_id, name, created_at) VALUES (?, ?, 'Musterkunde GmbH (Beispieldaten)', ?)", CLIENT_ID, TEAM_ID, NOW);
  run("INSERT INTO sites (id, team_id, name, origin, verify_token, verified_at, created_at) VALUES (?, ?, 'Beispielshop (Beispieldaten)', ?, 'sample', ?, ?)",
    SITE_ID, TEAM_ID, ORIGIN, NOW, NOW);
  run("UPDATE sites SET client_id = ? WHERE id = ?", CLIENT_ID, SITE_ID);
  const crawl = JSON.stringify({
    robots: 'found',
    sitemapFiles: [`${ORIGIN}/sitemap.xml`],
    sitemapFileCount: 1,
    sitemapUrls: 8,
    fromSitemap: 2,
    fromLinks: 1,
    skipped: {},
  });
  run(`INSERT INTO scans (id, site_id, kind, status, created_at, started_at, finished_at, pages_scanned, page_limit, critical, serious, moderate, minor, new_issues, fixed_issues, evidence_hash, crawl)
       VALUES (?, ?, 'scheduled', 'done', ?, ?, ?, 3, 100, 2, 3, 1, 1, 2, 1, 'e3b0c44298fc1c149afbf4c8996fb924samplehash', ?)`,
    SCAN_ID, SITE_ID, NOW, NOW, NOW, crawl);
  const pages = [`${ORIGIN}/`, `${ORIGIN}/produkte`, `${ORIGIN}/kontakt`];
  for (const url of pages) run("INSERT INTO scan_pages (scan_id, url, status) VALUES (?, ?, 200)", SCAN_ID, url);
  const issues: [string, string, string, string, string, string, string][] = [
    [`${ORIGIN}/produkte`, 'image-alt', 'critical', '1.1.1', 'Bilder müssen einen Alternativtext haben', 'img.hero', '<img src="/hero.jpg">'],
    [`${ORIGIN}/kontakt`, 'label', 'critical', '1.3.1, 4.1.2', 'Formularelemente müssen Beschriftungen haben', 'input#email', '<input id="email" type="email">'],
    [`${ORIGIN}/`, 'link-name', 'serious', '2.4.4, 4.1.2', 'Links müssen einen erkennbaren Namen haben', 'a.icon', '<a class="icon" href="/warenkorb"></a>'],
    [`${ORIGIN}/produkte`, 'color-contrast', 'serious', '1.4.3', 'Elemente müssen ein ausreichendes Kontrastverhältnis haben', 'p.muted', '<p class="muted">Nur 19,90 €</p>'],
    [`${ORIGIN}/`, 'button-name', 'serious', '4.1.2', 'Schaltflächen müssen einen erkennbaren Namen haben', 'button.icon-only', '<button class="icon-only"></button>'],
    [`${ORIGIN}/kontakt`, 'heading-order', 'moderate', '1.3.1', 'Die Überschriftenreihenfolge sollte sinnvoll sein', 'h4', '<h4>Öffnungszeiten</h4>'],
    [`${ORIGIN}/produkte`, 'meta-viewport', 'minor', '1.4.4', 'Zoom und Skalierung dürfen nicht verhindert werden', 'meta[name=viewport]', '<meta name="viewport" content="width=device-width, maximum-scale=1">'],
  ];
  let n = 0;
  for (const [page, rule, impact, wcag, help, target, html] of issues) {
    run("INSERT INTO scan_issues (scan_id, page_url, rule_id, impact, wcag, help, help_url, target, html, fingerprint) VALUES (?,?,?,?,?,?,?,?,?,?)",
      SCAN_ID, page, rule, impact, wcag, help, 'https://dequeuniversity.com/rules/axe/4.10/' + rule, target, html, `fp-${++n}`);
  }
}

const LOGO_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAKAAAAAoCAIAAAD2TmbPAAAAaklEQVR42u3aMQ0AMAhFQRxUEZbwv1ENkHRpjjwF/1biZOnjwgSABViABViABVgD4F6dWQELsAALMGDAgAEDBgxYgAVYgAUYMGDAgAELsAALsAADBgwYMGDAgOXxXYAFWIABC7AAC7CedAEdV/xM/wj5pgAAAABJRU5ErkJggg==';
function logoDataUri(): string {
  return `data:image/png;base64,${LOGO_PNG}`;
}

async function main() {
  seed();
  mkdirSync(OUT_DIR, { recursive: true });
  const standard: Branding = { name: 'Allyfolio', color: '#1e3a8a', logoDataUri: null, whiteLabel: false };
  const whiteLabel: Branding = { name: 'Nordlicht Digital', color: '#0f3d6e', logoDataUri: logoDataUri(), whiteLabel: true };
  const stdPath = resolve(OUT_DIR, 'allyfolio-beispielbericht-de.pdf');
  const wlPath = resolve(OUT_DIR, 'allyfolio-whitelabel-beispielbericht-de.pdf');
  writeFileSync(stdPath, await reportPdf(SCAN_ID, standard, 'de'));
  writeFileSync(wlPath, await reportPdf(SCAN_ID, whiteLabel, 'de'));
  console.log('wrote', stdPath, readFileSync(stdPath).length, 'bytes');
  console.log('wrote', wlPath, readFileSync(wlPath).length, 'bytes');
  await closeBrowser();
}

main().catch((e) => { console.error(e); process.exit(1); });

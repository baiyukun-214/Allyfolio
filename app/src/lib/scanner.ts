import { chromium, type Browser, type Page } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { createHash } from 'node:crypto';
import { config } from '../config.ts';
import { assertPublicHost, parsePublicUrl, UnsafeUrlError } from './ssrf.ts';
import { dismissConsent } from './consent.ts';
import { CONTRAST_RULE_IDS, extractContrastData, settleMotion, shouldDropInvisibleContrast } from './contrast-issue.ts';

export type Impact = 'critical' | 'serious' | 'moderate' | 'minor';
export const IMPACTS: Impact[] = ['critical', 'serious', 'moderate', 'minor'];
export interface Issue {
  pageUrl: string; ruleId: string; impact: Impact; wcag: string[]; help: string; helpUrl: string; target: string; html: string; fingerprint: string;
  /** Measured contrast ratio from axe (color-contrast); null/omitted on other rules or when axe had no number. */
  contrastRatio?: number | null; contrastExpected?: number | null; contrastFg?: string | null; contrastBg?: string | null;
}
export interface PageResult { url: string; finalUrl: string; status: number | null; issues: Issue[]; links: string[]; error?: string }

/** axe tags like "wcag111" → "1.1.1", "wcag2aa" → level. */
export function wcagRefs(tags: string[]): string[] {
  const sc = tags.filter((t) => /^wcag\d{3,4}$/.test(t)).map((t) => { const d = t.slice(4); return d.length === 3 ? d.split('').join('.') : `${d[0]}.${d[1]}.${d.slice(2)}`; });
  const lvl = tags.find((t) => /^wcag2(1|2)?a{1,3}$/.test(t));
  const level = lvl ? lvl.replace(/^wcag2(1|2)?/, '').toUpperCase() : '';
  return sc.map((s) => (level ? `WCAG ${s} (${level})` : `WCAG ${s}`));
}
export const fingerprint = (pageUrl: string, ruleId: string, target: string) => createHash('sha256').update(`${new URL(pageUrl).pathname}|${ruleId}|${target}`).digest('hex').slice(0, 24);

let browserP: Promise<Browser> | undefined;
/** With SCAN_PROXY set, ALL browser traffic (incl. loopback, which Chromium bypasses by default) goes through the egress proxy, which checks the IP at connect time. WebRTC is kept off non-proxied UDP. */
export function browserLaunchOptions() {
  const args = ['--disable-dev-shm-usage', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp', '--webrtc-ip-handling-policy=disable_non_proxied_udp'];
  if (!config.scanProxy) return { args };
  return { args: [...args, '--proxy-bypass-list=<-loopback>'], proxy: { server: config.scanProxy, bypass: '<-loopback>' } };
}
export function browser() { return (browserP ??= chromium.launch(browserLaunchOptions())); }
export async function closeBrowser() { if (browserP) { const b = await browserP; browserP = undefined; await b.close(); } }

// Simple semaphore to cap concurrent browser pages.
let active = 0; const waiters: (() => void)[] = [];
async function acquire() { if (active < config.scanConcurrency) { active++; return; } await new Promise<void>((r) => waiters.push(r)); active++; }
function release() { active--; waiters.shift()?.(); }
/** Current browser load: pages being scanned and requests waiting for a slot. */
export const scanLoad = () => ({ active, queued: waiters.length, slots: config.scanConcurrency });

/** Every request the page makes (incl. each redirect hop, subresource, iframe) is re-checked against the SSRF guard. */
async function guardPage(page: Page) {
  await page.route('**/*', async (route) => {
    const req = route.request();
    let u: URL;
    try { u = new URL(req.url()); } catch { return route.abort('blockedbyclient'); }
    if (u.protocol === 'data:' || u.protocol === 'blob:') return route.continue();
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return route.abort('blockedbyclient');
    try { await assertPublicHost(u.hostname); } catch { return route.abort('blockedbyclient'); }
    if (!['document', 'stylesheet', 'script', 'font', 'image', 'xhr', 'fetch'].includes(req.resourceType())) return route.abort('blockedbyclient');
    try {
      // Fetch from Node with redirects disabled so the browser re-requests each hop and it gets re-checked here.
      const resp = await route.fetch({ maxRedirects: 0, timeout: 15000 });
      return route.fulfill({ response: resp });
    } catch { return route.abort('failed'); }
  });
}

export async function scanPage(rawUrl: string, opts: { collectLinks?: boolean } = {}): Promise<PageResult> {
  const url = parsePublicUrl(rawUrl);
  await assertPublicHost(url.hostname);
  await acquire();
  const b = await browser();
  const ctx = await b.newContext({ userAgent: 'Mozilla/5.0 AllyfolioBot/0.1 (+https://allyfolio.com/bot)', viewport: { width: 1280, height: 900 }, serviceWorkers: 'block', acceptDownloads: false, javaScriptEnabled: true });
  const page = await ctx.newPage();
  const deadline = setTimeout(() => ctx.close().catch(() => {}), config.scanTimeoutMs + 5000);
  try {
    await guardPage(page);
    const res = await page.goto(url.href, { waitUntil: 'load', timeout: config.scanTimeoutMs });
    if (!res) throw new Error('No response from the page.');
    // 401/403/407/429/451: the site (or its WAF/CDN) refused us – often geo or data-centre blocking.
    if ([401, 403, 407, 429, 451].includes(res.status())) return { url: url.href, finalUrl: page.url(), status: res.status(), issues: [], links: [], error: 'The site refused the connection.' };
    const finalUrl = page.url();
    parsePublicUrl(finalUrl); // final URL after redirects must still be acceptable
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
    await dismissConsent(page).catch(() => {}); // best effort, capped at 2 s, never fails the scan
    await settleMotion(page); // resting styles before axe (avoid mid-animation contrast hits)
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const issues: Issue[] = [];
    let droppedContrast = 0;
    for (const v of r.violations) for (const n of v.nodes) {
      const targetParts = n.target.map(String);
      const target = targetParts.join(' ');
      const contrast = CONTRAST_RULE_IDS.has(v.id) ? extractContrastData(n) : null;
      if (CONTRAST_RULE_IDS.has(v.id)) {
        // Only filter contrast rules; other rules stay even if visually hidden (AT may still hit them).
        if (await shouldDropInvisibleContrast(page, targetParts)) { droppedContrast++; continue; }
      }
      issues.push({
        pageUrl: finalUrl, ruleId: v.id, impact: (v.impact ?? 'minor') as Impact, wcag: wcagRefs(v.tags), help: v.help, helpUrl: v.helpUrl,
        target, html: (n.html ?? '').slice(0, 500), fingerprint: fingerprint(finalUrl, v.id, target),
        contrastRatio: contrast?.contrastRatio ?? null, contrastExpected: contrast?.contrastExpected ?? null,
        contrastFg: contrast?.contrastFg ?? null, contrastBg: contrast?.contrastBg ?? null,
      });
    }
    if (droppedContrast) console.info?.(`[scan] dropped ${droppedContrast} invisible contrast node(s) on ${finalUrl}`);
    let links: string[] = [];
    // Rendered DOM (after scripts ran), including open shadow roots; plus hreflang alternates and rel=next.
    if (opts.collectLinks) links = await page.locator('a[href], area[href], link[rel="alternate"][hreflang][href], link[rel="next"][href]').evaluateAll((els) => els.map((a) => (a as HTMLAnchorElement).href)).catch(() => []);
    return { url: url.href, finalUrl, status: res.status(), issues, links };
  } catch (e: any) {
    if (e instanceof UnsafeUrlError) throw e;
    const msg = classifyLoadError(String(e?.message ?? ''));
    return { url: url.href, finalUrl: url.href, status: null, issues: [], links: [], error: msg };
  } finally { clearTimeout(deadline); await ctx.close().catch(() => {}); release(); }
}

import { createRequire } from 'node:module';
import { t, type Locale, type ReportLocale } from '../i18n.ts';
type AxeLocale = { rules: Record<string, { help: string }> };
const axeZh = createRequire(import.meta.url)('axe-core/locales/zh_CN.json') as AxeLocale;
const axeDe = createRequire(import.meta.url)('axe-core/locales/de.json') as AxeLocale;
/** Localised rule help text: axe-core's own zh_CN translations, falling back to English. */
export function ruleHelp(ruleId: string, english: string, l: ReportLocale | string = 'en'): string {
  const h = t(l).htmlLang;
  return h === 'zh-CN' ? axeZh.rules[ruleId]?.help ?? english : h === 'de' ? axeDe.rules[ruleId]?.help ?? english : english;
}
export function summarize(issues: Issue[]) {
  const counts: Record<Impact, number> = { critical: 0, serious: 0, moderate: 0, minor: 0 };
  const rules = new Map<string, { ruleId: string; impact: Impact; help: string; helpUrl: string; wcag: string[]; count: number; examples: string[] }>();
  for (const i of issues) {
    counts[i.impact]++;
    const r = rules.get(i.ruleId) ?? { ruleId: i.ruleId, impact: i.impact, help: i.help, helpUrl: i.helpUrl, wcag: i.wcag, count: 0, examples: [] };
    r.count++; if (r.examples.length < 3) r.examples.push(i.target); rules.set(i.ruleId, r);
  }
  const byImpact = IMPACTS.map((impact) => ({ impact, count: counts[impact], rules: [...rules.values()].filter((r) => r.impact === impact).sort((a, b) => b.count - a.count) }));
  return { total: issues.length, counts, byImpact };
}
export const AUTOMATION_NOTE = t('en').automationNote;

/** Map a Playwright/Chromium navigation error to one of the internal scanner messages (see i18n scanError). */
export function classifyLoadError(m: string): string {
  if (/ERR_NAME_NOT_RESOLVED|ERR_NAME_RESOLUTION_FAILED|ENOTFOUND/.test(m)) return 'We could not find that domain.';
  if (/Timeout|ERR_TIMED_OUT|ERR_CONNECTION_TIMED_OUT/i.test(m)) return 'The page took too long to load.';
  if (/ERR_BLOCKED_BY_CLIENT/.test(m)) return 'That address is not publicly reachable.';
  if (/ERR_CONNECTION_REFUSED|ERR_CONNECTION_RESET|ERR_CONNECTION_CLOSED|ERR_CONNECTION_ABORTED|ERR_EMPTY_RESPONSE|ERR_TUNNEL_CONNECTION_FAILED|ERR_PROXY_CONNECTION_FAILED|ERR_SSL_PROTOCOL_ERROR|ERR_HTTP2_PROTOCOL_ERROR/.test(m)) return 'The site refused the connection.';
  if (/ERR_TOO_MANY_REDIRECTS/.test(m)) return 'Too many redirects.';
  return 'We could not load that page.';
}

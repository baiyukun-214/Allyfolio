import { en, type Dict } from './en';
import { zh } from './zh';
import { de } from './de';
export type Locale = 'en' | 'zh-CN' | 'de';
export const LOCALES: Locale[] = ['en', 'zh-CN', 'de'];
/** Locales offered in the language switcher, hreflang and the sitemap. /zh stays online but is noindex and unlisted. */
export const PUBLIC_LOCALES: Locale[] = ['en', 'de'];
const dicts: Record<Locale, Dict> = { en, 'zh-CN': zh, de };
export const prefix = (l: Locale) => (l === 'zh-CN' ? '/zh' : l === 'de' ? '/de' : '');
/** Locale-independent paths that have a German page under /de. Everything else links to the English page. */
export const DE_PATHS = new Set(['/', '/pricing', '/free-scan', '/terms', '/privacy', '/refund', '/imprint', '/accessibility-statement', '/bot', '/features', '/blog', '/blog/what-the-eaa-means-for-smes', '/blog/warum-overlays-nicht-funktionieren', '/fuer-agenturen', '/dpa', '/avv', '/bfsg', '/bfsg-check', '/shopware-barrierefreiheit', '/shopify-bfsg', '/accessibe-alternative']);
/** English slug → German slug when they differ (DPA ↔ AVV). */
export const DE_SLUG: Record<string, string> = { '/dpa': '/avv', '/blog/why-accessibility-overlays-dont-work': '/blog/warum-overlays-nicht-funktionieren' };
export const EN_SLUG: Record<string, string> = Object.fromEntries(Object.entries(DE_SLUG).map(([en, de]) => [de, en]));
export const hasDe = (base: string) => DE_PATHS.has(base) || base in DE_SLUG || base in EN_SLUG;
/** Strip a locale prefix and .html suffix → the locale-independent page path ("/" for home). */
export function basePath(pathname: string): string {
  let p = pathname.replace(/\.html$/, '').replace(/\/index$/, '');
  p = p.replace(/^\/(zh|de)(?=\/|$)/, '');
  return p === '' ? '/' : p;
}
export const localeFromPath = (pathname: string): Locale =>
  /^\/zh(\/|\.html$|$)/.test(pathname) ? 'zh-CN' : /^\/de(\/|\.html$|$)/.test(pathname) ? 'de' : 'en';
export function localize(path: string, l: Locale): string {
  if (/^(https?:|mailto:)/.test(path)) return path;
  const [p, hash] = path.split('#');
  let page = p || '/';
  // German exists only for listed pages; other links from German pages go to the English page.
  // /dpa (EN) and /avv (DE) are paired even though the slugs differ.
  if (l === 'de') {
    if (!hasDe(page)) {
      return hash !== undefined ? `${page}#${hash}` : page;
    }
    page = DE_SLUG[page] ?? page;
  } else if (l === 'en') {
    page = EN_SLUG[page] ?? page;
  }
  const pre = prefix(l);
  const out = pre ? (page === '/' ? pre : `${pre}${page}`) : page;
  return hash !== undefined ? `${out}#${hash}` : out;
}
export function i18n(pathname: string) {
  const lang = localeFromPath(pathname);
  return { lang, t: dicts[lang], l: (p: string) => localize(p, lang) };
}
export const dict = (l: Locale) => dicts[l];

/** German nav/footer labels: mark links that still open the English page. */
export function navLabel(label: string, href: string, lang: Locale): string {
  if (lang !== 'de') return label;
  const page = href.split('#')[0] || '/';
  return hasDe(page) ? label : `${label} (EN)`;
}

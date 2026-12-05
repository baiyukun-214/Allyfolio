import { html, type Html } from '../lib/html.ts';
import { t, pickerLocales, PUBLIC_LOCALES, type Locale } from '../i18n.ts';
import { config } from '../config.ts';
/** Allyfolio mark (direction B). Decorative: the link carries the accessible name. Keep in sync with site/src/components/Logo.astro. */
const logo = html`<svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><defs><linearGradient id="af-logo-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#4f46e5"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#af-logo-g)"/><path d="M16 14h18l10 10v26a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3z" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/><path d="M20 27h12M20 35h8" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M40 40a8 8 0 0 1 8 8M40 31a17 17 0 0 1 17 17" fill="none" stroke="#c7d2fe" stroke-width="4.5" stroke-linecap="round"/><circle cx="40" cy="48" r="3.5" fill="#c7d2fe"/></svg>`;
export interface PageOpts { title: string; body: Html; user?: { email: string; clients?: boolean; teams?: { id: string; name: string; role: string }[]; teamId?: string; switchCsrf?: Html } | null; current?: string; flash?: { kind: 'ok' | 'error'; msg: string } | null; locale?: Locale; path?: string; backToSite?: boolean }
/** Marketing-site URL in the given locale (German under /de, internal Chinese under /zh). */
export const siteLink = (l: Locale, path = '/') => {
  const prefix = l === 'de' ? '/de' : l === 'zh-CN' ? '/zh' : '';
  if (!prefix) return `${config.siteUrl}${path}`;
  return `${config.siteUrl}${path === '/' ? prefix : prefix + path}`;
};
/** Header language switcher: other customer-facing UI languages (PUBLIC_LOCALES = en, de).
 *  Internal Chinese sessions (?lang=zh) also get links back to English and German; Chinese is never offered to customers. */

/** Legal links in the app footer. German includes AVV; other locales include DPA in the same position. The refund label is the 30-day refund policy, not a Widerrufsbelehrung. */
export function legalLinks(locale: Locale) {
  const L = t(locale).layout;
  const dpaOrAvv: [string, string] = locale === 'de' ? [siteLink(locale, '/avv'), 'AVV'] : [siteLink(locale, '/dpa'), 'DPA'];
  const items: [string, string][] = [
    [siteLink(locale, '/terms'), L.terms],
    [siteLink(locale, '/privacy'), L.privacy],
    [siteLink(locale, '/refund'), L.refund],
    dpaOrAvv,
    [siteLink(locale, '/imprint'), L.imprint],
  ];
  return items.map(([href, label]) => html`<li><a href="${href}">${label}</a></li>`);
}

export function langSwitch(locale: Locale, path = '/') {
  const others = pickerLocales(PUBLIC_LOCALES, locale).filter((x) => x !== locale);
  if (!others.length) return '';
  return others.map((other) => { const O = t(other);
    return html`<li><a class="lang-switch" href="/lang?to=${other}&amp;next=${encodeURIComponent(path)}" hreflang="${O.htmlLang}" lang="${O.htmlLang}" aria-label="${O.switchToAria}"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg><span>${O.langName}</span></a></li>`; });
}
export function page({ title, body, user, current, flash, locale = 'en', path = '/', backToSite }: PageOpts): string {
  const T = t(locale), L = T.layout;
  const links = user ? [['/app', L.sites], ...(user.clients ? [['/app/clients', L.clients]] : []), ['/app/team', L.team], ['/app/billing', L.billing], ['/app/settings', L.settings]] : [];
  const siteNav = html`<nav class="sitebar" aria-label="${L.site}"><div class="in"><ul>
    <li><a href="${siteLink(locale)}">${L.website}</a></li><li><a href="${siteLink(locale, '/blog')}">${L.blog}</a></li><li><a href="${siteLink(locale, '/pricing')}">${L.pricing}</a></li></ul></div></nav>`;
  const robots = locale === 'zh-CN' ? html`<meta name="robots" content="noindex, nofollow">` : '';
  return '<!doctype html>' + html`<html lang="${T.htmlLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${robots}
<title>${title} | Allyfolio</title><link rel="icon" href="/static/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/static/app.css"><script src="/static/app.js" defer></script></head>
<body><a class="skip" href="#main">${L.skip}</a>
<header class="top">${user ? siteNav : ''}<div class="in"><a class="brand" href="${siteLink(locale)}" aria-label="${L.homeAria}">${logo}<span>Allyfolio</span></a>
<nav class="main" aria-label="${L.main}"><ul>${links.map(([h, l]) => html`<li><a href="${h}" ${current === h ? html`aria-current="page"` : ''}>${l}</a></li>`)}
${langSwitch(locale, path)}
${user ? html`<li><form method="post" action="/logout"><button class="btn btn-secondary" type="submit">${L.logout}<span class="sr-only"> ${user.email}</span></button></form></li>` : html`<li><a href="/login">${L.login}</a></li><li><a class="btn btn-primary" href="/signup">${L.signup}</a></li>`}
</ul></nav></div></header>
<main id="main" tabindex="-1">${backToSite ? html`<p class="back-site"><a href="${siteLink(locale)}">${L.backToSite}</a></p>` : ''}${user?.teams && user.teams.length > 1 && user.switchCsrf ? html`<form class="team-bar" method="post" action="/app/team/switch">${user.switchCsrf}<input type="hidden" name="next" value="${path}"><label for="switch-team">${L.teamSwitchLabel}</label><select id="switch-team" name="team_id">${user.teams.map((tm) => html`<option value="${tm.id}" ${tm.id === user.teamId ? 'selected' : ''}>${tm.name}</option>`)}</select><button class="btn btn-secondary" type="submit">${L.teamSwitchBtn}</button></form>` : ''}${flash ? html`<div class="alert alert-${flash.kind}" role="${flash.kind === 'error' ? 'alert' : 'status'}">${flash.msg}</div>` : ''}${body}<div class="toasts" id="toasts" role="status" aria-live="polite"></div></main>
<footer><div class="in"><p>${L.footer}</p><ul class="footlinks"><li><a href="${siteLink(locale)}">${L.website}</a></li><li><a href="${siteLink(locale, '/blog')}">${L.blog}</a></li><li><a href="${siteLink(locale, '/pricing')}">${L.pricing}</a></li></ul><ul class="footlinks" aria-label="${L.legal}">${legalLinks(locale)}</ul></div></footer>
</body></html>`.__html;
}

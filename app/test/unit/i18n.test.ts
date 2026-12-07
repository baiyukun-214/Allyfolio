import { test } from 'node:test';
import assert from 'node:assert/strict';
import { t, normLocale, fromAcceptLanguage, marketingRefererLocale, trError, LOCALES, PUBLIC_LOCALES, PUBLIC_REPORT_LOCALES, pickerLocales } from '../../src/i18n.ts';
import { paddleLocale } from '../../src/lib/billing/paddle.ts';
import { ruleHelp } from '../../src/lib/scanner.ts';
import { LimitError } from '../../src/lib/plans.ts';

test('normLocale and Accept-Language', () => {
  assert.equal(normLocale('zh'), 'zh-CN'); assert.equal(normLocale('zh-cn'), 'zh-CN'); assert.equal(normLocale('en-GB'), 'en'); assert.equal(normLocale('fr'), null);
  assert.equal(normLocale('de'), 'de'); assert.equal(normLocale('de-DE'), 'de');
  assert.equal(fromAcceptLanguage('zh-CN,zh;q=0.9,en;q=0.8'), 'en', 'Chinese is internal-only: a Chinese browser gets English');
  assert.equal(fromAcceptLanguage('zh-CN'), null);
  assert.equal(fromAcceptLanguage('de-DE,en;q=0.5'), 'de');
  assert.equal(fromAcceptLanguage('fr-FR'), null);
});
test('customer-facing languages: app UI English + Deutsch; internal zh only shows when already in use', () => {
  assert.deepEqual(PUBLIC_LOCALES, ['en', 'de']); assert.deepEqual(PUBLIC_REPORT_LOCALES, ['en', 'de']);
  assert.deepEqual(pickerLocales(PUBLIC_LOCALES, 'en'), ['en', 'de']);
  assert.deepEqual(pickerLocales(PUBLIC_LOCALES, 'de'), ['en', 'de']);
  assert.deepEqual(pickerLocales(PUBLIC_LOCALES, 'zh-CN'), ['en', 'de', 'zh-CN']);
  assert.deepEqual(pickerLocales(PUBLIC_REPORT_LOCALES, 'en'), ['en', 'de']);
});
test('marketing-site Referer is German only for /de paths on the site host', () => {
  const site = 'https://allyfolio.com';
  assert.equal(marketingRefererLocale('https://allyfolio.com/de', site), 'de');
  assert.equal(marketingRefererLocale('https://www.allyfolio.com/de/fuer-agenturen', site), 'de');
  assert.equal(marketingRefererLocale('https://allyfolio.com/', site), null);
  assert.equal(marketingRefererLocale('https://allyfolio.com/pricing', site), null);
  assert.equal(marketingRefererLocale('https://allyfolio.com/zh', site), null, 'Chinese marketing pages must not auto-select zh');
  assert.equal(marketingRefererLocale('https://evil.example/de', site), null);
  assert.equal(marketingRefererLocale('https://allyfolio.com.evil/de', site), null);
});
test('Paddle.js v2 checkout locale follows the UI language', () => {
  assert.equal(paddleLocale('de'), 'de');
  assert.equal(paddleLocale('en'), 'en');
  assert.equal(paddleLocale('zh-CN'), 'zh-Hans');
});
const keysDeep = (o: any, p = ''): string[] => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? keysDeep(v, p + k + '.') : [p + k]);
test('zh and de dictionaries have every key of en, with the same types', () => {
  const en = keysDeep(t('en')), zh = new Set(keysDeep(t('zh-CN'))), de = new Set(keysDeep(t('de')));
  for (const k of en) {
    assert.ok(zh.has(k), `missing zh key ${k}`);
    assert.ok(de.has(k), `missing de key ${k}`);
  }
});
test('German UI strings are actually German on core surfaces', () => {
  const D = t('de'), E = t('en');
  assert.equal(D.langName, 'Deutsch'); assert.equal(D.htmlLang, 'de');
  assert.equal(D.switchToAria, 'Auf Deutsch umschalten');
  assert.equal(D.auth.loginTitle, 'Anmelden');
  assert.equal(D.auth.signupH, 'Erstellen Sie Ihr Konto');
  assert.match(D.dash.emptySitesNoPlan, /Tarif/);
  assert.equal(D.bill.cancelConfirmTitle, 'Dieses Abo kündigen?');
  assert.match(D.bill.wl, /Agency-Tarif, 99 €\/Monat/);
  assert.equal(D.layout.billing, 'Abrechnung');
  assert.equal(D.layout.refund, 'Rückerstattung');
  assert.equal(D.auth.magicH, 'Lieber einen Anmeldelink?');
  assert.doesNotMatch(`${D.auth.magicH} ${D.auth.exists} ${D.auth.magicBtn}`, /Magic Link/i);
  assert.notEqual(D.auth.magicBtn, E.auth.magicBtn);
  assert.notEqual(D.mon.scanNow, E.mon.scanNow);
});
test('planPill skips the plan/Tarif suffix for none, keeps it for paid plans; Chinese unchanged', () => {
  assert.equal(t('en').dash.planPill(t('en').plans.none, 0, 1), 'No plan · 0/1 site');
  assert.equal(t('en').dash.planPill(t('en').plans.starter, 0, 1), 'Starter plan · 0/1 site');
  assert.equal(t('de').dash.planPill(t('de').plans.none, 0, 1), 'Kein Tarif · 0/1 Website');
  assert.equal(t('de').dash.planPill(t('de').plans.starter, 0, 1), 'Starter-Tarif · 0/1 Website');
  assert.equal(t('zh-CN').dash.planPill(t('zh-CN').plans.none, 0, 1), '未选方案 · 0/1 个网站');
  assert.equal(t('zh-CN').dash.planPill(t('zh-CN').plans.starter, 0, 1), '入门版 · 0/1 个网站');
  assert.doesNotMatch(t('en').dash.planPill(t('en').plans.none, 0, 1), /plan plan/);
  assert.doesNotMatch(t('de').dash.planPill(t('de').plans.none, 0, 1), /Tarif-Tarif/);
});
test('billing choose button order is natural per locale', () => {
  assert.equal(t('en').bill.choose('Starter'), 'Choose Starter');
  assert.equal(t('de').bill.choose('Starter'), 'Starter wählen');
  assert.equal(t('de').bill.choose('Business'), 'Business wählen');
  assert.equal(t('de').bill.choose('Agency'), 'Agency wählen');
  assert.equal(t('zh-CN').bill.choose('入门版'), '选择 入门版');
  assert.doesNotMatch(t('de').bill.choose('Starter'), /^Wählen /);
});
test('automation note keeps the 57% caveat and manual review in all languages', () => {
  assert.match(t('en').automationNote, /57%.*manual review/s);
  assert.match(t('zh-CN').automationNote, /57%.*人工审查/s);
  assert.match(t('de').automationNote, /57 %.*manuelle Prüfung/s);
});
const FORBIDDEN = /\b(compliant|compliance|certified|certificat\w*|guarantee\w*)\b|合规认证|保证合规|已认证|\b(konform|zertifiziert|garantiert|rechtssicher|manipulationssicher)\b|tamper-proof|coming soon|demnächst|bald verfügbar/i;
test('score note keeps the 57% caveat and says it is not a legal assessment in all languages', () => {
  assert.match(t('en').mon.score, /^Allyfolio internal score/); assert.match(t('zh-CN').mon.score, /^Allyfolio 内部评分/);
  assert.match(t('de').mon.score, /Interner Allyfolio-Wert/);
  assert.match(t('en').mon.scoreNote, /about 57%, per Deque.*not a full accessibility audit or legal assessment/s);
  assert.match(t('zh-CN').mon.scoreNote, /约 57%.*不是完整的无障碍审查或法律评估/s);
  assert.match(t('de').mon.scoreNote, /57 %.*keine rechtliche Bewertung/s);
});
test('no forbidden claims in any dictionary string', () => {
  for (const l of LOCALES) {
    const strings: string[] = [];
    const walk = (o: any) => { for (const v of Object.values(o)) { if (typeof v === 'string') strings.push(v); else if (typeof v === 'function') { try { const r = v('X', 1, 1); strings.push(Array.isArray(r) ? r.join('') : String(r)); } catch {} } else if (v && typeof v === 'object') walk(v); } };
    walk(t(l));
    for (const s of strings) assert.doesNotMatch(s, FORBIDDEN, s);
  }
});
test('error and rule help translation', () => {
  assert.equal(trError('zh-CN', t('en').errors.notPublic), t('zh-CN').errors.notPublic);
  assert.equal(trError('en', 'anything'), 'anything');
  assert.equal(ruleHelp('image-alt', 'Images must have alternative text', 'zh-CN'), '图像必须有替代文本');
  assert.equal(ruleHelp('image-alt', 'Images must have alternative text', 'en'), 'Images must have alternative text');
  assert.notEqual(ruleHelp('image-alt', 'Images must have alternative text', 'de'), 'Images must have alternative text');
  assert.equal(ruleHelp('no-such-rule', 'Fallback', 'zh-CN'), 'Fallback');
});
test('limit errors are localised', () => {
  const e = new LimitError('sites', 'starter', 1);
  assert.match(e.msg('en'), /Starter plan includes 1 site\./);
  assert.match(e.msg('zh-CN'), /入门版/);
  assert.match(e.msg('de'), /Starter-Tarif umfasst 1 Website/);
});

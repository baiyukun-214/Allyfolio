import { test } from 'node:test';
import assert from 'node:assert/strict';
import { legalLinks, siteLink } from '../../src/views/layout.ts';
import { t, type Locale } from '../../src/i18n.ts';
import { config } from '../../src/config.ts';

function items(locale: Locale): [string, string][] {
  const html = legalLinks(locale).map((x) => x.__html).join('');
  return [...html.matchAll(/<a href="([^"]+)">([^<]*)<\/a>/g)].map((m) => [m[1], m[2]]);
}

test('English and Chinese footers include DPA between refund and imprint; German keeps AVV only', () => {
  const base = config.siteUrl;
  const en = items('en');
  const L = t('en').layout;
  assert.deepEqual(en, [
    [siteLink('en', '/terms'), L.terms],
    [siteLink('en', '/privacy'), L.privacy],
    [siteLink('en', '/refund'), L.refund],
    [`${base}/dpa`, 'DPA'],
    [siteLink('en', '/imprint'), L.imprint],
  ]);
  assert.equal(L.refund, 'Refund policy');
  assert.doesNotMatch(en.map(([, label]) => label).join(' '), /AVV|Widerrufsbelehrung/);

  const de = items('de');
  const D = t('de').layout;
  assert.deepEqual(de, [
    [siteLink('de', '/terms'), D.terms],
    [siteLink('de', '/privacy'), D.privacy],
    [siteLink('de', '/refund'), D.refund],
    [`${base}/de/avv`, 'AVV'],
    [siteLink('de', '/imprint'), D.imprint],
  ]);
  assert.doesNotMatch(de.map((x) => x.join(' ')).join('\n'), /DPA|\/dpa|Widerrufsbelehrung/);
  assert.notEqual(D.refund, 'Widerrufsbelehrung');

  const zh = items('zh-CN');
  const Z = t('zh-CN').layout;
  assert.deepEqual(zh, [
    [siteLink('zh-CN', '/terms'), Z.terms],
    [siteLink('zh-CN', '/privacy'), Z.privacy],
    [siteLink('zh-CN', '/refund'), Z.refund],
    [`${base}/zh/dpa`, 'DPA'],
    [siteLink('zh-CN', '/imprint'), Z.imprint],
  ]);
  assert.doesNotMatch(zh.map(([, label]) => label).join(' '), /AVV/);
});

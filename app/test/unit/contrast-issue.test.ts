import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  extractContrastData,
  formatContrastNote,
  formatRatioNumber,
  CONTRAST_RULE_IDS,
} from '../../src/lib/contrast-issue.ts';

test('formatRatioNumber: up to two decimals, trim zeros, DE comma', () => {
  assert.equal(formatRatioNumber(2.31, false), '2.31');
  assert.equal(formatRatioNumber(4.5, false), '4.5');
  assert.equal(formatRatioNumber(3, false), '3');
  assert.equal(formatRatioNumber(2.31, true), '2,31');
  assert.equal(formatRatioNumber(4.5, true), '4,5');
});

test('formatContrastNote: DE / EN / ZH; omit when measured missing', () => {
  assert.equal(formatContrastNote(2.31, 4.5, 'de'), 'gemessen etwa 2,31:1 statt der empfohlenen 4,5:1');
  assert.equal(formatContrastNote(2.31, 4.5, 'en'), 'measured about 2.31:1, recommended 4.5:1');
  assert.equal(formatContrastNote(2.31, 4.5, 'zh-CN'), '测得约 2.31:1，建议 4.5:1');
  assert.equal(formatContrastNote(null, 4.5, 'en'), null);
  assert.equal(formatContrastNote(2.31, null, 'en'), null);
});

test('extractContrastData reads axe-core 4.14 field names', () => {
  const d = extractContrastData({
    any: [{
      id: 'color-contrast',
      data: {
        contrastRatio: 2.31,
        expectedContrastRatio: '4.5:1',
        fgColor: '#bbbbbb',
        bgColor: '#ffffff',
      },
    }],
  });
  assert.equal(d.contrastRatio, 2.31);
  assert.equal(d.contrastExpected, 4.5);
  assert.equal(d.contrastFg, '#bbbbbb');
  assert.equal(d.contrastBg, '#ffffff');
  assert.deepEqual(extractContrastData({ any: [{ data: { foo: 1 } }] }), {
    contrastRatio: null, contrastExpected: null, contrastFg: null, contrastBg: null,
  });
});

test('CONTRAST_RULE_IDS covers AA and AAA contrast rules', () => {
  assert.ok(CONTRAST_RULE_IDS.has('color-contrast'));
  assert.ok(CONTRAST_RULE_IDS.has('color-contrast-enhanced'));
});

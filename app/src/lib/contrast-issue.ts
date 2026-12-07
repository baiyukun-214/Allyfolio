/**
 * Contrast findings: extract axe-core color-contrast check data, format report notes,
 * and decide when a contrast hit is not actually visible to a sighted user.
 *
 * axe-core 4.14 color-contrast check data fields (confirmed in axe.js):
 *   contrastRatio (number, truncated to 2 decimals), expectedContrastRatio (string e.g. "4.5:1"),
 *   fgColor / bgColor (hex strings).
 */
import type { Page } from 'playwright';
import type { ReportLocale } from '../i18n.ts';

export const CONTRAST_RULE_IDS = new Set(['color-contrast', 'color-contrast-enhanced']);

export type ContrastData = {
  contrastRatio: number | null;
  contrastExpected: number | null;
  contrastFg: string | null;
  contrastBg: string | null;
};

type AxeCheckLike = { id?: string; data?: unknown };
type AxeNodeLike = { any?: AxeCheckLike[]; all?: AxeCheckLike[]; none?: AxeCheckLike[] };

function parseExpected(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') {
    const n = parseFloat(raw.replace(/:1\s*$/, '').trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function parseMeasured(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  if (typeof raw === 'string') {
    const n = parseFloat(raw.replace(/:1\s*$/, '').trim());
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Pull measured/expected ratios and colours from an axe node’s check data. */
export function extractContrastData(node: AxeNodeLike): ContrastData {
  const empty: ContrastData = { contrastRatio: null, contrastExpected: null, contrastFg: null, contrastBg: null };
  const checks = [...(node.any ?? []), ...(node.all ?? []), ...(node.none ?? [])];
  for (const c of checks) {
    const d = c?.data;
    if (!d || typeof d !== 'object') continue;
    const data = d as Record<string, unknown>;
    if (data.contrastRatio == null && data.expectedContrastRatio == null && data.fgColor == null && data.bgColor == null) continue;
    const measured = parseMeasured(data.contrastRatio);
    const expected = parseExpected(data.expectedContrastRatio);
    const fg = typeof data.fgColor === 'string' && data.fgColor ? data.fgColor : null;
    const bg = typeof data.bgColor === 'string' && data.bgColor ? data.bgColor : null;
    if (measured == null && expected == null && !fg && !bg) continue;
    return { contrastRatio: measured, contrastExpected: expected, contrastFg: fg, contrastBg: bg };
  }
  return empty;
}

/** Round to at most 2 decimals and trim trailing zeros (2.31 → "2.31", 4.5 → "4.5", 3 → "3"). */
export function formatRatioNumber(n: number, decimalComma: boolean): string {
  const rounded = Math.round(n * 100) / 100;
  let s = rounded.toFixed(2).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  if (decimalComma) s = s.replace('.', ',');
  return s;
}

/**
 * Localised one-liner for reports. Returns null when axe did not supply both measured and
 * recommended ratios (never invent a number).
 */
export function formatContrastNote(
  measured: number | null | undefined,
  expected: number | null | undefined,
  locale: ReportLocale | string,
): string | null {
  if (measured == null || !Number.isFinite(measured)) return null;
  if (expected == null || !Number.isFinite(expected)) return null;
  const de = locale === 'de' || String(locale).startsWith('de');
  const zh = locale === 'zh-CN' || locale === 'zh' || String(locale).startsWith('zh');
  const m = formatRatioNumber(measured, de);
  const e = formatRatioNumber(expected, de);
  if (de) return `gemessen etwa ${m}:1 statt der empfohlenen ${e}:1`;
  if (zh) return `测得约 ${m}:1，建议 ${e}:1`;
  return `measured about ${m}:1, recommended ${e}:1`;
}

/**
 * Jump CSS animations/transitions to their end state so axe sees resting styles.
 * Do not use `animation: none` — that can leave fade-ins stuck at opacity:0 and
 * cause visible contrast issues to be dropped by the visibility filter.
 */
export async function settleMotion(page: Page): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' }).catch(() => {});
  await page.addStyleTag({
    content: `*, *::before, *::after {
      animation-duration: 0s !important;
      animation-delay: 0s !important;
      animation-iteration-count: 1 !important;
      animation-fill-mode: forwards !important;
      transition-duration: 0s !important;
      transition-delay: 0s !important;
      scroll-behavior: auto !important;
    }`,
  }).catch(() => {});
  await page.evaluate(() => {
    const finish = (anims: Animation[]) => {
      for (const a of anims) {
        try { a.finish(); } catch { /* already finished / not finishable */ }
      }
    };
    finish(typeof document.getAnimations === 'function' ? document.getAnimations() : []);
  }).catch(() => {});
  await page.waitForTimeout(100);
}

/**
 * Drop only when we can prove the contrast target is not visibly rendered for a sighted user.
 * Uncertain (missing element, odd selector) → keep. Below-the-fold → keep.
 */
export async function shouldDropInvisibleContrast(page: Page, targetParts: string[]): Promise<boolean> {
  const selector = targetParts.filter((p) => typeof p === 'string').at(-1);
  if (!selector) return false;
  try {
    const visible = await page.evaluate((sel) => {
      let el: Element | null = null;
      try { el = document.querySelector(sel); } catch { return null; }
      if (!el) return null;
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') return false;
      if (parseFloat(style.opacity || '1') === 0) return false;
      const rects = Array.from(el.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
      const boxes = rects.length ? rects : [el.getBoundingClientRect()];
      if (boxes.every((r) => r.width <= 0 || r.height <= 0)) return false;
      const docW = Math.max(document.documentElement.scrollWidth, document.documentElement.clientWidth, window.innerWidth);
      // Horizontally outside the scrollable document → off-canvas (drop). Vertical ignored (below-fold kept).
      const inDocX = boxes.some((r) => {
        const left = r.left + window.scrollX;
        const right = r.right + window.scrollX;
        return right > 0 && left < docW;
      });
      if (!inDocX) return false;
      for (const r of boxes) {
        let node: Element | null = el.parentElement;
        let clipped = false;
        while (node && node !== document.documentElement) {
          const cs = window.getComputedStyle(node);
          const ox = cs.overflowX, oy = cs.overflowY, o = cs.overflow;
          const clipX = ox === 'hidden' || ox === 'clip' || o === 'hidden' || o === 'clip';
          const clipY = oy === 'hidden' || oy === 'clip' || o === 'hidden' || o === 'clip';
          if (clipX || clipY) {
            const nr = node.getBoundingClientRect();
            const hitX = r.right > nr.left && r.left < nr.right;
            const hitY = r.bottom > nr.top && r.top < nr.bottom;
            const canScrollX = node.scrollWidth > node.clientWidth + 1;
            const canScrollY = node.scrollHeight > node.clientHeight + 1;
            if (clipX && !hitX && !canScrollX) { clipped = true; break; }
            if (clipY && !hitY && !canScrollY) { clipped = true; break; }
            if ((clipX || clipY) && !(hitX && hitY) && !canScrollX && !canScrollY) { clipped = true; break; }
          }
          node = node.parentElement;
        }
        if (!clipped) return true;
      }
      return false;
    }, selector);
    return visible === false;
  } catch {
    return false;
  }
}

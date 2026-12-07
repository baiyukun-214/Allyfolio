import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';

process.env.ALLOW_PRIVATE_TARGETS = '1';
process.env.DATABASE_PATH = ':memory:';
process.env.WORKER = '0';
process.env.LOG_LEVEL = 'warn';

const fixture = readFileSync(new URL('../fixtures/contrast-visibility.html', import.meta.url));
let server: http.Server, base = '';
let scanPage: typeof import('../../src/lib/scanner.ts').scanPage;
let closeBrowser: typeof import('../../src/lib/scanner.ts').closeBrowser;
let formatContrastNote: typeof import('../../src/lib/contrast-issue.ts').formatContrastNote;

before(async () => {
  server = http.createServer((_req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(fixture);
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(server.address() as any).port}`;
  ({ scanPage, closeBrowser } = await import('../../src/lib/scanner.ts'));
  ({ formatContrastNote } = await import('../../src/lib/contrast-issue.ts'));
});
after(async () => { await closeBrowser(); server.close(); });

test('scanPage: keep visible + fade-in + below-fold contrast; drop display:none / opacity:0 / off-canvas; store ratios', async () => {
  const r = await scanPage(base + '/');
  assert.ok(!r.error, r.error ?? "");
  const contrast = r.issues.filter((i) => i.ruleId === 'color-contrast');
  const targets = contrast.map((i) => i.target).join('\n');

  assert.ok(contrast.some((i) => /#visible-low/.test(i.target)), `visible kept: ${targets}`);
  assert.ok(contrast.some((i) => /#fade-in-low/.test(i.target)), `fade-in end state kept: ${targets}`);
  assert.ok(contrast.some((i) => /#below-fold/.test(i.target)), `below-fold kept: ${targets}`);
  assert.ok(!contrast.some((i) => /#display-none/.test(i.target)), `display:none dropped: ${targets}`);
  assert.ok(!contrast.some((i) => /#opacity-zero/.test(i.target)), `opacity:0 dropped: ${targets}`);
  assert.ok(!contrast.some((i) => /#drawer/.test(i.target)), `off-canvas dropped: ${targets}`);

  const vis = contrast.find((i) => /#visible-low/.test(i.target))!;
  assert.ok(typeof vis.contrastRatio === 'number' && vis.contrastRatio > 0 && vis.contrastRatio < 4.5, String(vis.contrastRatio));
  assert.ok(typeof vis.contrastExpected === 'number' && vis.contrastExpected >= 3, String(vis.contrastExpected));
  assert.ok(vis.contrastFg && vis.contrastBg, `${vis.contrastFg}/${vis.contrastBg}`);
  const note = formatContrastNote(vis.contrastRatio!, vis.contrastExpected!, 'de');
  assert.ok(note && /gemessen etwa/.test(note) && /statt der empfohlenen/.test(note), String(note));
});

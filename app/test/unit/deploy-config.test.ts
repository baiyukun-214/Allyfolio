import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, statSync, utimesSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { t } from '../../src/i18n.ts';
// Config is read at import time, so evaluate it in a child process with a controlled environment.
const evalWith = (env: Record<string, string>, code: string) => execFileSync(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', code],
  { env: { PATH: process.env.PATH ?? '', NODE_TEST_CONTEXT: 'child', ...env }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const cfg = "const { config } = await import('./src/config.ts');";

test('BILLING_CHECKOUT_ENABLED is off unless the value is exactly true', () => {
  assert.equal(evalWith({}, `${cfg} console.log(config.billing.checkoutEnabled)`), 'false');
  assert.equal(evalWith({ BILLING_CHECKOUT_ENABLED: '' }, `${cfg} console.log(config.billing.checkoutEnabled)`), 'false');
  assert.equal(evalWith({ BILLING_CHECKOUT_ENABLED: '1' }, `${cfg} console.log(config.billing.checkoutEnabled)`), 'false');
  assert.equal(evalWith({ BILLING_CHECKOUT_ENABLED: 'yes' }, `${cfg} console.log(config.billing.checkoutEnabled)`), 'false');
  assert.equal(evalWith({ BILLING_CHECKOUT_ENABLED: 'TRUE' }, `${cfg} console.log(config.billing.checkoutEnabled)`), 'false');
  assert.equal(evalWith({ BILLING_CHECKOUT_ENABLED: 'true', PADDLE_ENV: 'sandbox' }, `${cfg} console.log(config.billing.checkoutEnabled)`), 'true');
});
test('PADDLE_ENV: sandbox by default, live (and production) select the live API', () => {
  assert.equal(evalWith({}, `${cfg} console.log(config.billing.paddle.env)`), 'sandbox');
  assert.equal(evalWith({ PADDLE_ENV: 'live' }, `${cfg} console.log(config.billing.paddle.env)`), 'production');
  assert.equal(evalWith({ PADDLE_ENV: 'production' }, `${cfg} console.log(config.billing.paddle.env)`), 'production');
  assert.equal(evalWith({ PADDLE_ENV: 'bogus' }, `${cfg} console.log(config.billing.paddle.env)`), 'sandbox');
});
test('Paddle price IDs come from env vars', () => {
  const out = evalWith({ PADDLE_PRICE_STARTER: 'pri_a', PADDLE_PRICE_BUSINESS: 'pri_b', PADDLE_PRICE_AGENCY: 'pri_c', PADDLE_PRICE_ONEOFF: 'pri_d' }, `${cfg} console.log(Object.values(config.billing.paddle.prices).join(','))`);
  assert.equal(out, 'pri_a,pri_b,pri_c,pri_d');
});
test('SITE_ORIGINS is a comma-separated list', () => {
  assert.equal(evalWith({ SITE_ORIGINS: 'https://allyfolio.com, https://www.allyfolio.com' }, `${cfg} console.log(JSON.stringify(config.siteOrigins))`), '["https://allyfolio.com","https://www.allyfolio.com"]');
});
test('mailer falls back to console logging when RESEND_API_KEY is missing', () => {
  const code = "const { mailer, ConsoleMailer, ResendMailer } = await import('./src/lib/mailer.ts'); console.log(mailer.constructor.name)";
  assert.equal(evalWith({ MAILER: 'resend' }, code).split('\n').pop(), 'ConsoleMailer');
  assert.equal(evalWith({}, code), 'ConsoleMailer');
  assert.equal(evalWith({ RESEND_API_KEY: 're_placeholder_for_test' }, code), 'ResendMailer');
});
test('score is labelled as an internal score, not a compliance measure (en / de / zh)', () => {
  assert.equal(t('en').mon.score, 'Allyfolio internal score – not a measure of legal conformance');
  assert.equal(t('zh-CN').mon.score, 'Allyfolio 内部评分——不代表是否符合法规要求');
  assert.equal(t('de').mon.score, 'Interner Allyfolio-Wert – kein Maß für die Einhaltung rechtlicher Anforderungen');
  assert.match(t('en').mon.scoreAria(80), /^Allyfolio internal score: 80 out of 100\. Not a measure of legal conformance/);
  assert.match(t('zh-CN').mon.scoreAria(80), /^Allyfolio 内部评分/);
  for (const l of ['en', 'de', 'zh-CN'] as const) assert.match(t(l).mon.scoreNote, /57/);
  assert.match(t('en').mon.scoreNote, /not a full accessibility audit or legal assessment/);
});
test('deploy files: env example has placeholders only and PUBLIC_APP_LIVE is never true', () => {
  const ex = readFileSync(new URL('../../.env.example', import.meta.url), 'utf8');
  for (const k of ['SITE_ORIGINS', 'RESEND_API_KEY', 'PADDLE_ENV', 'PADDLE_WEBHOOK_SECRET', 'PADDLE_PRICE_STARTER', 'PADDLE_PRICE_BUSINESS', 'PADDLE_PRICE_AGENCY', 'PADDLE_PRICE_ONEOFF', 'SESSION_SECRET', 'BILLING_CHECKOUT_ENABLED'])
    assert.match(ex, new RegExp(`^${k}=`, 'm'), k);
  assert.match(ex, /^BILLING_CHECKOUT_ENABLED=\s*$/m, 'checkout stays unset in the example');
  assert.doesNotMatch(ex, /re_[A-Za-z0-9]{20,}|pdl_(live|sdbx)_apikey_[A-Za-z0-9]{10,}|ntfset_[A-Za-z0-9]{10,}/);
  for (const f of ['../../docker-compose.yml', '../../Dockerfile', '../../deploy/Caddyfile', '../../DEPLOY.md', '../../.env.example']) {
    const txt = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.doesNotMatch(txt, /PUBLIC_APP_LIVE\s*=\s*["']?true/);
    assert.doesNotMatch(txt, /BILLING_CHECKOUT_ENABLED\s*=\s*["']?true/);
  }
  assert.match(readFileSync(new URL('../../deploy/Caddyfile', import.meta.url), 'utf8'), /^app\.allyfolio\.com \{/m);
  assert.match(readFileSync(new URL('../../deploy/Caddyfile', import.meta.url), 'utf8'), /roll_keep_for 336h\b/, 'log retention matches 14-day privacy policy');
});

test('backups: R2 retention only prunes top-level backup files; the daily evidence anchor runs after each backup', () => {
  const b = readFileSync(new URL('../../deploy/backup.sh', import.meta.url), 'utf8');
  const del = b.split('\n').filter((l) => /rclone delete/.test(l));
  assert.equal(del.length, 1); assert.match(del[0], /--include "\/allyfolio-\*\.db\.gz"/, 'retention must not touch anchors/');
  assert.match(b, /\/deploy\/anchor\.sh \|\| echo "\[anchor\] FAILED"/);
  const a = readFileSync(new URL('../../deploy/anchor.sh', import.meta.url), 'utf8');
  assert.match(a, /sqlite3 -readonly/); assert.match(a, /\$BACKUP_RCLONE_REMOTE\/anchors/); assert.doesNotMatch(a, /rclone (delete|purge|sync)/);
  assert.doesNotMatch(a, /rclone\.conf|config show/, 'never print rclone config');
});

test('closed-checkout copy exists in en and de, without payment prompts or launch promises', () => {
  for (const l of ['en', 'de'] as const) {
    const D = t(l).dash, B = t(l).bill;
    assert.ok(D.noPlanClosedH && D.noPlanClosed && D.noPlanClosedLink);
    assert.ok(B.checkoutClosed && B.checkoutClosedH && B.checkoutClosedLead && B.checkoutClosedScan);
    const blob = [D.noPlanClosedH, D.noPlanClosed, D.noPlanClosedLink, B.checkoutClosed, B.checkoutClosedH, B.checkoutClosedLead, B.checkoutClosedScan].join('\n');
    const soon = 'coming' + ' soon';
    const bald = 'bald ' + 'verfügbar';
    const demn = 'demn' + 'ächst';
    assert.doesNotMatch(blob, /choose a plan|buy a one-off|straight to checkout/i);
    assert.doesNotMatch(blob, new RegExp(soon + '|' + demn + '|' + bald, 'i'));
    // Banned marketing words: build the pattern from parts so the test itself does not contain them.
    const banned = ['com'+'pliant', 'certif'+'ied', 'guaran'+'tee', 'kon'+'form', 'zertifiz'+'iert', 'garan'+'tiert'];
    assert.doesNotMatch(blob, new RegExp(banned.join('|'), 'i'));
  }
  assert.match(t('en').dash.noPlanClosed, /free scan of one page/);
  assert.match(t('de').dash.noPlanClosed, /kostenlos prüfen/);
});

test('AF-06 & AF-07: Caddyfile scrubs URI tokens + headers; prune-logs.sh copytruncates active log and deletes archives >= 13d (<= 14d max)', () => {
  const caddy = readFileSync(new URL('../../deploy/Caddyfile', import.meta.url), 'utf8');
  assert.match(caddy, /request>uri\s+regexp/);
  assert.match(caddy, /request>headers>Cookie\s+delete/);
  assert.match(caddy, /request>headers>Authorization\s+delete/);
  assert.match(caddy, /resp_headers>Set-Cookie\s+delete/);

  const compose = readFileSync(new URL('../../docker-compose.yml', import.meta.url), 'utf8');
  assert.match(compose, /caddydata:\/caddydata/);
  assert.match(compose, /max-size:\s*"10m"/);
  assert.match(compose, /max-file:\s*"3"/);

  const dir = mkdtempSync(join(tmpdir(), 'af-logs-'));
  try {
    const logDir = join(dir, 'logs');
    mkdirSync(logDir);
    const active = join(logDir, 'access.log');
    writeFileSync(active, '{"ts":1000,"msg":"low traffic line"}\n');
    const activeInoBefore = statSync(active).ino;

    const nowEpoch = Math.floor(Date.now() / 1000);
    const oldArchive = join(logDir, 'access-daily-old.log');
    const freshArchive = join(logDir, 'access-daily-fresh.log');
    writeFileSync(oldArchive, '{"ts":1,"msg":"expired"}\n');
    writeFileSync(freshArchive, '{"ts":2,"msg":"recent"}\n');
    // 320h old (>= 312h threshold) vs 120h old (< 312h threshold)
    utimesSync(oldArchive, nowEpoch - 320 * 3600, nowEpoch - 320 * 3600);
    utimesSync(freshArchive, nowEpoch - 120 * 3600, nowEpoch - 120 * 3600);

    const script = fileURLToPath(new URL('../../deploy/prune-logs.sh', import.meta.url));
    execFileSync('/bin/sh', [script], { env: { ...process.env, LOG_DIR: logDir, MAX_AGE_HOURS: '312', NOW_EPOCH: String(nowEpoch) } });

    assert.equal(existsSync(oldArchive), false, 'expired archive (>=13d) removed');
    assert.equal(existsSync(freshArchive), true, 'recent archive (<13d) kept');
    assert.equal(statSync(active).size, 0, 'active log truncated without deleting');
    assert.equal(statSync(active).ino, activeInoBefore, 'active log inode preserved so Caddy FD stays valid');
    const dailyArchives = readdirSync(logDir).filter((f) => f.startsWith('access-daily-epoch-'));
    assert.equal(dailyArchives.length, 1);
    assert.match(readFileSync(join(logDir, dailyArchives[0]), 'utf8'), /low traffic line/);

    // Re-running while active log is empty creates no extra empty archive
    execFileSync('/bin/sh', [script], { env: { ...process.env, LOG_DIR: logDir, MAX_AGE_HOURS: '312', NOW_EPOCH: String(nowEpoch + 10) } });
    assert.equal(readdirSync(logDir).filter((f) => f.startsWith('access-daily-epoch-')).length, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

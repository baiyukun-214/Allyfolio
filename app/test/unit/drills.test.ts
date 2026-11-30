import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawnSync, spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, chmodSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const DRILL_CHECK = fileURLToPath(new URL('../../deploy/drills/drill-check.mjs', import.meta.url));
const RESTORE_DRILL = fileURLToPath(new URL('../../deploy/drills/restore-drill.sh', import.meta.url));

function createValidDb(dbPath: string, withUser = true) {
  const d = new DatabaseSync(dbPath);
  d.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT, created_at TEXT NOT NULL);
    CREATE TABLE teams (id TEXT PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE memberships (team_id TEXT NOT NULL, user_id TEXT NOT NULL);
    CREATE TABLE sites (id TEXT PRIMARY KEY, team_id TEXT NOT NULL);
    CREATE TABLE scans (id TEXT PRIMARY KEY, site_id TEXT);
    CREATE TABLE scan_issues (id INTEGER PRIMARY KEY);
    CREATE TABLE sessions (id TEXT PRIMARY KEY);
    CREATE TABLE billing_events (id TEXT PRIMARY KEY);
    CREATE TABLE waitlist (id INTEGER PRIMARY KEY);
  `);
  if (withUser) d.prepare("INSERT INTO users (id, email, password_hash, created_at) VALUES ('u1', 'drill@example.invalid', 'h', '2026-01-01')").run();
  d.close();
}

test('AF-11: drill-check.mjs passes on healthy endpoints/DB and exits non-zero on integrity, login or scan failures', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'af-drill-chk-'));
  const dbPath = join(dir, 'ok.db');
  const badDbPath = join(dir, 'corrupt.db');
  createValidDb(dbPath);
  writeFileSync(badDbPath, 'not a sqlite database');

  let mode: 'ok' | 'no_session' | 'no_dash' | 'scan_error' = 'ok';
  const srv = http.createServer((req, res) => {
    const u = (req.url ?? '/').split('?')[0];
    if (u === '/login' || u === '/signup') {
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end('<form><input type="hidden" name="_csrf" value="csrf1"></form>');
    }
    if (u === '/login/link') { res.writeHead(200); return res.end('ok'); }
    if (u === '/login/callback') {
      if (mode === 'no_session') { res.writeHead(302, { location: '/login' }); return res.end(); }
      res.writeHead(302, { location: '/app', 'set-cookie': 'af_session=s1; Path=/; HttpOnly' });
      return res.end();
    }
    if (u === '/signup' || u === '/login') { res.writeHead(200); return res.end('ok'); }
    if (u === '/logout') { res.writeHead(303, { location: '/login' }); return res.end(); }
    if (u === '/app') {
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end(mode === 'no_dash' ? '<html><body>Login</body></html>' : '<html><body><button>Log out</button></body></html>');
    }
    if (u === '/api/scan') {
      if (mode === 'scan_error') { res.writeHead(502, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ code: 'load_failed', error: 'blocked' })); }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ total: 2 }));
    }
    res.writeHead(404); res.end();
  });
  srv.removeAllListeners('request');
  srv.on('request', (req, res) => {
    const u = (req.url ?? '/').split('?')[0];
    if (req.method === 'POST' && (u === '/signup' || u === '/login')) {
      res.writeHead(303, { location: '/app', 'set-cookie': 'af_session=s2; Path=/; HttpOnly' });
      return res.end();
    }
    if (u === '/login' || u === '/signup') {
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end('<form><input type="hidden" name="_csrf" value="csrf1"></form>');
    }
    if (u === '/login/link') { res.writeHead(200); return res.end('ok'); }
    if (u === '/login/callback') {
      if (mode === 'no_session') { res.writeHead(302, { location: '/login' }); return res.end(); }
      res.writeHead(302, { location: '/app', 'set-cookie': 'af_session=s1; Path=/; HttpOnly' });
      return res.end();
    }
    if (u === '/logout') { res.writeHead(303, { location: '/login' }); return res.end(); }
    if (u === '/app') {
      res.writeHead(200, { 'content-type': 'text/html' });
      return res.end(mode === 'no_dash' ? '<html><body>Login</body></html>' : '<html><body><button>Log out</button></body></html>');
    }
    if (u === '/api/scan') {
      if (mode === 'scan_error') { res.writeHead(502, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ code: 'load_failed', error: 'blocked' })); }
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ total: 2 }));
    }
    res.writeHead(404); res.end();
  });
  await new Promise<void>((r) => srv.listen(0, '127.0.0.1', r));
  const baseUrl = `http://127.0.0.1:${(srv.address() as any).port}`;

  const runPhase = (phase: string, extraEnv: Record<string, string> = {}) => new Promise<{ status: number | null; stdout: string; stderr: string }>((resolve) => {
    const p = spawn(process.execPath, [DRILL_CHECK], {
      env: { ...process.env, PHASE: phase, DRILL_BASE_URL: baseUrl, DRILL_DB_PATH: dbPath, ...extraEnv },
    });
    let stdout = '', stderr = '';
    p.stdout.on('data', (d) => (stdout += d));
    p.stderr.on('data', (d) => (stderr += d));
    p.on('close', (status) => resolve({ status, stdout, stderr }));
  });

  try {
    // Happy path
    assert.equal((await runPhase('counts')).status, 0);
    assert.equal((await runPhase('link', { DRILL_EMAIL: 'drill@example.invalid' })).status, 0);
    assert.equal((await runPhase('callback', { DRILL_TOKEN: 'tok1' })).status, 0);
    assert.equal((await runPhase('signup')).status, 0);
    assert.equal((await runPhase('scan')).status, 0);

    // Failures must exit non-zero
    assert.notEqual((await runPhase('counts', { DRILL_DB_PATH: badDbPath })).status, 0, 'corrupt DB must fail');
    assert.notEqual((await runPhase('callback', { DRILL_TOKEN: '' })).status, 0, 'empty token must fail');
    mode = 'no_session';
    assert.notEqual((await runPhase('callback', { DRILL_TOKEN: 'tok1' })).status, 0, 'callback without session must fail');
    mode = 'no_dash';
    assert.notEqual((await runPhase('callback', { DRILL_TOKEN: 'tok1' })).status, 0, 'missing dashboard marker must fail');
    mode = 'scan_error';
    assert.notEqual((await runPhase('scan')).status, 0, 'scan API error must fail');
  } finally {
    srv.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('AF-11: restore-drill.sh propagates health timeout, missing token, and phase failures while cleaning only its own temp dir', () => {
  const root = mkdtempSync(join(tmpdir(), 'af-rdrill-'));
  const appDir = join(root, 'app');
  const backupsDir = join(appDir, 'backups');
  const drillRoot = join(root, 'drills');
  const unrelatedDir = join(drillRoot, 'keep-me');
  const binDir = join(root, 'bin');
  mkdirSync(backupsDir, { recursive: true });
  mkdirSync(unrelatedDir, { recursive: true });
  mkdirSync(binDir, { recursive: true });

  const seedDb = join(root, 'seed.db');
  createValidDb(seedDb, true);
  const gzBytes = gzipSync(execFileSync('/bin/cat', [seedDb]));
  writeFileSync(join(backupsDir, 'allyfolio-20261130T000000Z.db.gz'), gzBytes);

  const checkStub = join(root, 'stub-check.mjs');
  writeFileSync(checkStub, `
    const p = process.env.PHASE;
    if (p === 'counts') { console.log('[drill] integrity: ok'); console.log('DRILL_EMAIL=u@example.invalid'); }
    if (p === 'scan' && process.env.FAKE_SCAN_FAIL === '1') { console.error('[drill] FAIL: scan'); process.exit(1); }
  `);

  // Fake docker & curl shims
  const dockerShim = join(binDir, 'docker');
  writeFileSync(dockerShim, `#!/bin/sh
cmd="$1"; shift || true
case "$cmd" in
  compose)
    if [ "$1" = "ps" ] && [ "$2" = "-q" ]; then echo "cid_prod_app"; exit 0; fi
    echo "running"; exit 0 ;;
  inspect) echo "sha256:abcdef1234567890abcdef"; exit 0 ;;
  network|run|rm) exit 0 ;;
  logs)
    if [ "\${FAKE_NO_TOKEN:-0}" = "1" ]; then echo "nothing here"; else echo "http://127.0.0.1/login/callback?token=tok123"; fi
    exit 0 ;;
  exec)
    while [ $# -gt 0 ]; do
      case "$1" in
        -i) shift ;;
        -e) export "$2"; shift 2 ;;
        *) break ;;
      esac
    done
    shift # container name
    exec "$@" ;;
esac
`);
  chmodSync(dockerShim, 0o755);

  const curlShim = join(binDir, 'curl');
  writeFileSync(curlShim, `#!/bin/sh
if [ "\${FAKE_CURL_FAIL:-0}" = "1" ]; then exit 7; fi
echo '{"ok":true}'
`);
  chmodSync(curlShim, 0o755);

  const runDrill = (extraEnv: Record<string, string> = {}) => spawnSync(
    '/bin/bash', [RESTORE_DRILL],
    {
      env: {
        ...process.env,
        PATH: `${binDir}:${process.env.PATH ?? ''}`,
        APP_DIR: appDir,
        DRILL_ROOT: drillRoot,
        DRILL_CHECK: checkStub,
        HEALTH_RETRIES: '2',
        HEALTH_INTERVAL_S: '0',
        ...extraEnv,
      },
      encoding: 'utf8',
    }
  );

  try {
    const ok = runDrill();
    assert.equal(ok.status, 0, ok.stderr + ok.stdout);
    assert.match(ok.stdout, /DRILL OK/);
    assert.equal(existsSync(unrelatedDir), true, 'unrelated directory untouched');
    assert.deepEqual(readdirSync(drillRoot), ['keep-me'], 'only own temp dir cleaned up');

    const timeout = runDrill({ FAKE_CURL_FAIL: '1' });
    assert.notEqual(timeout.status, 0, 'health timeout must fail');
    assert.match(timeout.stdout + timeout.stderr, /HEALTH CHECK TIMED OUT/);
    assert.deepEqual(readdirSync(drillRoot), ['keep-me'], 'cleanup ran after timeout without touching unrelated dirs');

    const noTok = runDrill({ FAKE_NO_TOKEN: '1' });
    assert.notEqual(noTok.status, 0, 'missing magic-link token must fail');
    assert.match(noTok.stdout + noTok.stderr, /FAILED TO CAPTURE MAGIC-LINK TOKEN/);

    const scanFail = runDrill({ FAKE_SCAN_FAIL: '1' });
    assert.notEqual(scanFail.status, 0, 'scan failure must propagate past cleanup trap');
    assert.deepEqual(readdirSync(drillRoot), ['keep-me']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

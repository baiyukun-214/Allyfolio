import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { Writable } from 'node:stream';
import Fastify from 'fastify';
import { parseDsn, buildEnvelope, captureException, scrubUrl } from '../../src/lib/monitoring.ts';
test('DSN parsing (Sentry + GlitchTip shapes)', () => {
  assert.deepEqual(parseDsn('https://abc@o1.ingest.sentry.io/42'), { endpoint: 'https://o1.ingest.sentry.io/api/42/envelope/', publicKey: 'abc' });
  assert.deepEqual(parseDsn('https://k@glitchtip.example.eu/7'), { endpoint: 'https://glitchtip.example.eu/api/7/envelope/', publicKey: 'k' });
  assert.equal(parseDsn('nonsense'), null); assert.equal(captureException.length >= 1, true);
});
test('envelope scrubs tokens and is sent only with a DSN', async () => {
  const { body } = buildEnvelope(new Error('boom'), { method: 'GET', url: '/reset?token=secret123' });
  assert.match(body, /boom/); assert.doesNotMatch(body, /secret123/);
  assert.equal(await captureException(new Error('x'), {}, ''), false);
  let got = ''; const s = http.createServer((q, r) => { q.on('data', (c) => (got += c)); q.on('end', () => r.end('{}')); });
  await new Promise<void>((r) => s.listen(0, '127.0.0.1', r));
  assert.equal(await captureException(new Error('sent!'), {}, `http://pk@127.0.0.1:${(s.address() as any).port}/3`), true);
  s.close(); assert.match(got, /sent!/);
});

test('AF-06: scrubUrl and Fastify request logger redact tokens/emails across query, path and nested next without breaking handlers', async () => {
  assert.equal(scrubUrl('/reset?token=TOK_1'), '/reset?token=REDACTED');
  assert.equal(scrubUrl('/login/callback?token=TOK_2'), '/login/callback?token=REDACTED');
  assert.equal(scrubUrl('/api/waitlist/confirm?token=TOK_3'), '/api/waitlist/confirm?token=REDACTED');
  assert.equal(scrubUrl('/invite/INV_SECRET_99'), '/invite/REDACTED');
  assert.equal(scrubUrl('/r/unsubscribe?s=sch1&e=user%40x.de&t=HMAC_9'), '/r/unsubscribe?s=sch1&e=REDACTED&t=REDACTED');
  const scrubbedNext = scrubUrl('/login?next=%2Finvite%2FINV_NESTED_77');
  assert.doesNotMatch(scrubbedNext, /INV_NESTED_77/);
  assert.match(scrubbedNext, /\/login\?next=/);
  const scrubbedDouble = scrubUrl('/lang?to=en&next=%252Freset%253Ftoken%253DDOUBLE_TOK');
  assert.doesNotMatch(scrubbedDouble, /DOUBLE_TOK/);

  const lines: string[] = [];
  const stream = new Writable({ write(chunk, _enc, cb) { lines.push(chunk.toString('utf8')); cb(); } });
  const app = Fastify({
    logger: {
      level: 'info',
      stream,
      serializers: {
        req(req) {
          return { method: req.method, url: scrubUrl(req.url), host: req.host, remoteAddress: req.ip, remotePort: req.socket?.remotePort };
        },
      },
    },
  });
  app.get('/reset', async (req) => ({ token: (req.query as any).token }));
  app.get('/login/callback', async (req) => ({ token: (req.query as any).token }));
  app.get('/invite/:tok', async (req) => ({ tok: (req.params as any).tok }));
  app.get('/login', async (req) => ({ next: (req.query as any).next }));
  app.get('/boom', async () => { throw new Error('boom'); });

  const r1 = await app.inject({ method: 'GET', url: '/reset?token=DUMMY_RESET_SECRET' });
  assert.equal(r1.json().token, 'DUMMY_RESET_SECRET', 'handler still receives original token');
  const r2 = await app.inject({ method: 'GET', url: '/login/callback?token=DUMMY_MAGIC_SECRET' });
  assert.equal(r2.json().token, 'DUMMY_MAGIC_SECRET');
  const r3 = await app.inject({ method: 'GET', url: '/invite/DUMMY_INVITE_SECRET' });
  assert.equal(r3.json().tok, 'DUMMY_INVITE_SECRET');
  const r4 = await app.inject({ method: 'GET', url: '/login?next=%2Finvite%2FDUMMY_NEXT_SECRET' });
  assert.equal(r4.json().next, '/invite/DUMMY_NEXT_SECRET');
  await app.inject({ method: 'GET', url: '/boom?token=DUMMY_ERR_SECRET' });
  await app.close();

  const logBlob = lines.join('');
  assert.match(logBlob, /\/reset\?token=REDACTED/);
  assert.match(logBlob, /\/invite\/REDACTED/);
  for (const s of ['DUMMY_RESET_SECRET', 'DUMMY_MAGIC_SECRET', 'DUMMY_INVITE_SECRET', 'DUMMY_NEXT_SECRET', 'DUMMY_ERR_SECRET']) {
    assert.doesNotMatch(logBlob, new RegExp(s));
  }
});

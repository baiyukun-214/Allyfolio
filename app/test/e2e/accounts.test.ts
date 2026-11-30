import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fixtureServer, client } from './helpers.ts';
let app: any, fx: any, get: any, run: any, sentMail: any[];
const TOKEN_HOLDER = { token: '' };
before(async () => {
  fx = await fixtureServer({ '/': (_q, res) => { res.writeHead(200, { 'content-type': 'text/html' }); res.end(`<html><head><meta name="allyfolio-verification" content="${TOKEN_HOLDER.token}"></head><body>hi</body></html>`); } });
  app = await (await import('../../src/server.ts')).buildServer();
  ({ get, run } = await import('../../src/db.ts'));
  ({ sentMail } = await import('../../src/lib/mailer.ts'));
});
after(async () => { await app.close(); fx.server.close(); });

test('signup, add + verify site, site limit, seat limit, CSRF', async () => {
  const c = client(app);
  let r = await c.post('/signup', { email: 'owner@example.com', password: 'correct horse battery' }, '/signup');
  assert.equal(r.statusCode, 303); assert.equal(r.headers.location, '/app');
  r = await c.req('POST', '/app/sites', { name: 'x', origin: fx.base });
  assert.equal(r.statusCode, 403, 'missing CSRF must be rejected');
  r = await c.post('/app/sites', { name: 'Fixture', origin: fx.base });
  assert.equal(r.statusCode, 303); const sitePath = r.headers.location as string;
  const page = await c.req('GET', sitePath);
  TOKEN_HOLDER.token = page.body.match(/content="([0-9a-f]{32})"/)![1];
  r = await c.post(sitePath + '/verify', {}, sitePath);
  assert.match(decodeURIComponent(r.headers.location as string), /Ownership verified/);
  r = await c.post('/app/sites', { name: 'Second', origin: 'https://second.example.com' });
  assert.match(decodeURIComponent(r.headers.location as string), /includes 1 site/);
  r = await c.post('/app/team/invite', { email: 'b@example.com' }, '/app/team');
  assert.match(decodeURIComponent(r.headers.location as string), /includes 1 seat/);
  run("UPDATE teams SET plan = 'business'");
  r = await c.post('/app/team/invite', { email: 'b@example.com' }, '/app/team');
  assert.match(decodeURIComponent(r.headers.location as string), /Invite sent/);
  // invitee accepts via magic link login
  const invite = sentMail.at(-1).text.match(/\/invite\/\S+/)[0];
  const b = client(app);
  await b.post('/login/link', { email: 'b@example.com' }, '/login');
  const link = sentMail.at(-1).text.match(/\/login\/callback\?token=\S+/)[0];
  r = await b.req('GET', link); assert.equal(r.headers.location, '/app');
  r = await b.req('GET', invite); assert.equal(r.statusCode, 303);
  r = await b.req('GET', '/app'); assert.match(r.body, /Fixture/);
  // other users cannot see the site
  const x = client(app); await x.post('/signup', { email: 'x@example.com', password: 'another long password' }, '/signup');
  r = await x.req('GET', sitePath); assert.equal(r.statusCode, 404);
});
test('wrong password is rejected', async () => {
  const c = client(app);
  const r = await c.post('/login', { email: 'owner@example.com', password: 'wrong password!!' }, '/login');
  assert.equal(r.statusCode, 400);
});

test('logged-out team invite preserves next across login and lands on /invite/:token', async () => {
  const owner = client(app);
  await owner.post('/login', { email: 'owner@example.com', password: 'correct horse battery' }, '/login');
  let r = await owner.post('/app/team/invite', { email: 'late@example.com' }, '/app/team');
  assert.match(decodeURIComponent(r.headers.location as string), /Invite sent/);
  const invitePath = new URL(sentMail.at(-1).text.match(/https?:\/\/\S+\/invite\/\S+/)[0]).pathname;

  const inv = client(app);
  await inv.post('/signup', { email: 'late@example.com', password: 'another long password' }, '/signup');
  await inv.post('/logout', {}, '/app');

  // Click invite while logged out -> /login?next=... -> login -> redirected straight to /invite/:token -> /app with team site
  r = await inv.req('GET', invitePath);
  assert.equal(r.statusCode, 302);
  assert.match(r.headers.location as string, /^\/login\?next=%2Finvite%2F/);
  r = await inv.req('GET', r.headers.location as string);
  assert.equal(r.statusCode, 200);
  r = await inv.post('/login', { email: 'late@example.com', password: 'another long password' }, '/login');
  assert.equal(r.statusCode, 303);
  assert.equal(r.headers.location, invitePath);
  r = await inv.req('GET', invitePath);
  assert.equal(r.statusCode, 303);
  assert.equal(r.headers.location, '/app');
  r = await inv.req('GET', '/app');
  assert.match(r.body, /Fixture/);
});

test('AF-05: user with existing site enters invited team without losing personal site, can switch teams, and cannot switch or stay after removal', async () => {
  const owner = client(app);
  await owner.post('/login', { email: 'owner@example.com', password: 'correct horse battery' }, '/login');
  const ownerTeamId = get("SELECT team_id AS id FROM memberships m JOIN users u ON u.id = m.user_id WHERE u.email = 'owner@example.com'").id;
  run("UPDATE teams SET plan = 'agency' WHERE id = ?", ownerTeamId);

  // User already has a personal team with a site
  const u = client(app);
  await u.post('/signup', { email: 'hassite@example.com', password: 'has site password long' }, '/signup');
  let r = await u.post('/app/sites', { name: 'PersonalSite', origin: 'https://personal.example' });
  const personalSitePath = r.headers.location as string;
  const personalTeamId = get("SELECT team_id AS id FROM memberships m JOIN users u ON u.id = m.user_id WHERE u.email = 'hassite@example.com'").id;

  // Owner invites hassite@example.com; hassite accepts while logged out via magic link
  await owner.post('/app/team/invite', { email: 'hassite@example.com' }, '/app/team');
  const invitePath = new URL(sentMail.at(-1).text.match(/https?:\/\/\S+\/invite\/\S+/)[0]).pathname;
  await u.post('/logout', {}, '/app');

  r = await u.req('GET', invitePath);
  assert.equal(r.statusCode, 302);
  await u.req('GET', r.headers.location as string);
  await u.post('/login/link', { email: 'hassite@example.com' }, '/login');
  const magic = sentMail.at(-1).text.match(/\/login\/callback\?token=\S+/)[0];
  r = await u.req('GET', magic);
  assert.equal(r.headers.location, invitePath);
  r = await u.req('GET', invitePath);
  assert.equal(r.statusCode, 303);
  assert.equal(r.headers.location, '/app');

  // Now active team is owner's team (Fixture), role is member (no invite form), and personal site is preserved
  const dashInvited = await u.req('GET', '/app');
  assert.match(dashInvited.body, /Fixture/);
  assert.doesNotMatch(dashInvited.body, /PersonalSite/);
  assert.match(dashInvited.body, /action="\/app\/team\/switch"/);
  assert.equal((await u.req('GET', personalSitePath)).statusCode, 404, 'cannot mix personal site while in invited team');
  const teamPageInvited = await u.req('GET', '/app/team');
  assert.doesNotMatch(teamPageInvited.body, /action="\/app\/team\/invite"/, 'member role in invited team');

  // Switch back to personal team -> sees PersonalSite as owner
  r = await u.post('/app/team/switch', { team_id: personalTeamId });
  assert.equal(r.statusCode, 303);
  const dashPersonal = await u.req('GET', '/app');
  assert.match(dashPersonal.body, /PersonalSite/);
  assert.doesNotMatch(dashPersonal.body, /Fixture/);
  assert.equal((await u.req('GET', personalSitePath)).statusCode, 200);

  // Forged team_id is rejected
  r = await u.post('/app/team/switch', { team_id: 'nonexistent-team-id' });
  assert.equal(r.statusCode, 403);
  assert.match((await u.req('GET', '/app')).body, /PersonalSite/);

  // Switch back to invited team, then owner removes hassite -> session falls back to personal team without stale access
  await u.post('/app/team/switch', { team_id: ownerTeamId });
  assert.match((await u.req('GET', '/app')).body, /Fixture/);
  const hassiteUid = get("SELECT id FROM users WHERE email = 'hassite@example.com'").id;
  await owner.post('/app/team/remove', { user_id: hassiteUid }, '/app/team');
  const dashAfterRemoval = await u.req('GET', '/app');
  assert.match(dashAfterRemoval.body, /PersonalSite/);
  assert.doesNotMatch(dashAfterRemoval.body, /Fixture/);
});

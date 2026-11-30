import { withEffectivePlan } from './plans.ts';
import { randomBytes, randomUUID, scrypt as _scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { get, all, run, now, tx } from '../db.ts';
import { config } from '../config.ts';
const scrypt = promisify(_scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
export const SESSION_COOKIE = 'af_session';
const SESSION_DAYS = 30;

export async function hashPassword(pw: string) { const salt = randomBytes(16); const h = await scrypt(pw, salt, 64); return `scrypt$${salt.toString('base64')}$${h.toString('base64')}`; }
export async function verifyPassword(pw: string, stored: string | null) {
  if (!stored) return false; const [, s, h] = stored.split('$'); const exp = Buffer.from(h, 'base64');
  const got = await scrypt(pw, Buffer.from(s, 'base64'), exp.length); return timingSafeEqual(got, exp);
}
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

export function createUserWithTeam(email: string, passwordHash: string | null, name = '', locale: string | null = null, teamName?: string) {
  return tx(() => {
    const uid = randomUUID(), tid = randomUUID(), t = now();
    run('INSERT INTO users (id, email, password_hash, name, created_at, locale) VALUES (?,?,?,?,?,?)', uid, email, passwordHash, name, t, locale);
    run('INSERT INTO teams (id, name, created_at) VALUES (?,?,?)', tid, teamName ?? `${name || email.split('@')[0]}'s team`, t);
    run("INSERT INTO memberships (team_id, user_id, role, created_at) VALUES (?,?,'owner',?)", tid, uid, t);
    return { uid, tid };
  });
}
export function startSession(reply: FastifyReply, userId: string) {
  const id = randomBytes(32).toString('base64url');
  run('INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?,?,?,?)', sha256(id), userId, now(), new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString());
  reply.setCookie(SESSION_COOKIE, id, { path: '/', httpOnly: true, sameSite: 'lax', secure: config.appUrl.startsWith('https'), signed: true, maxAge: SESSION_DAYS * 86400 });
  setLoggedInHint(reply, true);
}
export function endSession(req: FastifyRequest, reply: FastifyReply) {
  const sid = readSid(req); if (sid) run('DELETE FROM sessions WHERE id = ?', sha256(sid));
  reply.clearCookie(SESSION_COOKIE, { path: '/' });
  setLoggedInHint(reply, false);
}
/** Non-HttpOnly, non-secret hint so the marketing site can show “Dashboard” instead of Log in. Carries no identity. */
export const HINT_COOKIE = 'af_logged_in';
export function setLoggedInHint(reply: FastifyReply, on: boolean) {
  const o = { path: '/', domain: config.cookieDomain, sameSite: 'lax' as const, secure: config.appUrl.startsWith('https') };
  if (on) reply.setCookie(HINT_COOKIE, '1', { ...o, maxAge: SESSION_DAYS * 86400 }); else reply.clearCookie(HINT_COOKIE, o);
}
function readSid(req: FastifyRequest) { const c = req.cookies[SESSION_COOKIE]; if (!c) return null; const u = req.unsignCookie(c); return u.valid ? u.value : null; }
export interface TeamSummary { id: string; name: string; role: string }
export interface Ctx { user: { id: string; email: string; name: string; locale?: string | null }; team: any; role: string; teams: TeamSummary[] }
export function currentUser(req: FastifyRequest): Ctx | null {
  const sid = readSid(req); if (!sid) return null;
  const sidHash = sha256(sid);
  const u = get<any>('SELECT u.id, u.email, u.name, u.locale, s.team_id AS session_team_id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > ?', sidHash, now());
  if (!u) return null;
  const { session_team_id: selectedTeamId, ...user } = u;
  const teams = all<TeamSummary>('SELECT t.id, t.name, m.role FROM memberships m JOIN teams t ON t.id = m.team_id WHERE m.user_id = ? ORDER BY m.created_at', user.id);
  const m = get<any>('SELECT t.*, m.role FROM memberships m JOIN teams t ON t.id = m.team_id WHERE m.user_id = ? ORDER BY CASE WHEN m.team_id = ? THEN 0 ELSE 1 END, m.created_at LIMIT 1', user.id, selectedTeamId ?? '');
  if (selectedTeamId && m?.id !== selectedTeamId) run('UPDATE sessions SET team_id = ? WHERE id = ?', m?.id ?? null, sidHash);
  return { user, team: withEffectivePlan(m), role: m?.role, teams };
}
/** Persist the active workspace on the current session after verifying membership. */
export function setSessionTeam(req: FastifyRequest, userId: string, teamId: string): boolean {
  const sid = readSid(req);
  if (!sid || !teamId) return false;
  if (!get('SELECT 1 FROM memberships WHERE user_id = ? AND team_id = ?', userId, teamId)) return false;
  run('UPDATE sessions SET team_id = ? WHERE id = ? AND user_id = ?', teamId, sha256(sid), userId);
  return true;
}
export function createLoginToken(email: string) {
  const token = randomBytes(32).toString('base64url');
  run('INSERT INTO login_tokens (token_hash, email, expires_at) VALUES (?,?,?)', sha256(token), email, new Date(Date.now() + 15 * 60_000).toISOString());
  return token;
}
export function consumeLoginToken(token: string): string | null {
  return tx(() => {
    const r = get<any>('SELECT * FROM login_tokens WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?', sha256(String(token ?? '')), now());
    if (!r) return null; run('UPDATE login_tokens SET used_at = ? WHERE token_hash = ?', now(), r.token_hash); return r.email as string;
  });
}

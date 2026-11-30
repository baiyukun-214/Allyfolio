import { get, run, now, all } from '../db.ts';
import { planOf, nextScanAt, effectivePlanSql } from '../lib/plans.ts';
export type JobType = 'site_scan' | 'retention' | 'apply_downgrades' | 'report_email' | 'report_email_now' | 'cancel_refunded_sub' | 'reconcile_refund';
export function enqueue(type: JobType, payload: object, runAt = now()) {
  return run('INSERT INTO jobs (type, payload, run_at, created_at) VALUES (?,?,?,?)', type, JSON.stringify(payload), runAt, now()).lastInsertRowid;
}
/** Atomically claim the next due job. Stale locks (crashed worker) are retried after 30 min. */
export function claim(): any | undefined {
  const t = now(), stale = new Date(Date.now() - 30 * 60_000).toISOString();
  return get(`UPDATE jobs SET status = 'running', locked_at = ?, attempts = attempts + 1 WHERE id = (
    SELECT id FROM jobs WHERE (status = 'queued' AND run_at <= ?) OR (status = 'running' AND locked_at < ?) ORDER BY run_at LIMIT 1) RETURNING *`, t, t, stale);
}
/** Atomically claim a specific queued job by ID (used to execute recovery jobs immediately after tx commit). */
export function claimById(id: number | bigint): any | undefined {
  return get("UPDATE jobs SET status = 'running', locked_at = ?, attempts = attempts + 1 WHERE id = ? AND status = 'queued' RETURNING *", now(), Number(id));
}
export function complete(id: number) { run("UPDATE jobs SET status = 'done' WHERE id = ?", id); }
const BILLING_RECOVERY_JOBS = new Set<string>(['cancel_refunded_sub', 'reconcile_refund']);
const MAIL_RETRY_JOBS = new Set<string>(['report_email', 'report_email_now']);
export function fail(id: number, err: string, attempts: number, type?: string) {
  const isBilling = !!type && BILLING_RECOVERY_JOBS.has(type);
  const isMail = !!type && MAIL_RETRY_JOBS.has(type);
  const maxAttempts = isBilling ? 12 : isMail ? 5 : 3;
  const delayMs = isBilling || isMail
    ? Math.min(60, 2 ** Math.min(Math.max(attempts - 1, 0), 6)) * 60_000
    : attempts * 5 * 60_000;
  if (attempts >= maxAttempts) run("UPDATE jobs SET status = 'failed', last_error = ? WHERE id = ?", err, id);
  else run("UPDATE jobs SET status = 'queued', last_error = ?, run_at = ? WHERE id = ?", err, new Date(Date.now() + delayMs).toISOString(), id);
}
export const hasPendingScan = (siteId: string) => !!get("SELECT 1 FROM jobs WHERE type = 'site_scan' AND status IN ('queued','running') AND json_extract(payload, '$.siteId') = ?", siteId);
export function scheduleFirstScan(siteId: string, team: any) {
  const plan = planOf(team.plan);
  if (!plan.frequency) return;
  if (!hasPendingScan(siteId)) enqueue('site_scan', { siteId, kind: 'scheduled' });
  run('UPDATE sites SET next_scan_at = ? WHERE id = ?', nextScanAt(plan), siteId);
}
/** Scheduler tick: enqueue due scheduled scans per plan frequency. */
export function enqueueDueScans(): number {
  const due = all<any>(`SELECT s.id, ${effectivePlanSql()} AS plan FROM sites s JOIN teams t ON t.id = s.team_id WHERE s.verified_at IS NOT NULL AND s.next_scan_at IS NOT NULL AND s.next_scan_at <= ? AND ${effectivePlanSql()} != 'none'`, now());
  for (const s of due) {
    if (!hasPendingScan(s.id)) enqueue('site_scan', { siteId: s.id, kind: 'scheduled' });
    run('UPDATE sites SET next_scan_at = ? WHERE id = ?', nextScanAt(planOf(s.plan)), s.id);
  }
  return due.length;
}

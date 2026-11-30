import { claim, claimById, complete, fail, enqueueDueScans, enqueue } from './queue.ts';
import { runSiteScan, applyRetention } from './siteScan.ts';
import { get } from '../db.ts';
const handlers: Record<string, (p: any, log: any) => Promise<unknown>> = {
  site_scan: (p, log) => runSiteScan(p, log),
  retention: async () => applyRetention(),
  apply_downgrades: async () => (await import('../lib/billing/index.ts')).applyDueDowngrades(),
  report_email: async (p) => (await import('../lib/reportMail.ts')).runScheduledReport(p),
  report_email_now: async (p) => (await import('../lib/reportMail.ts')).runManualReport(p),
  cancel_refunded_sub: async (p, log) => (await import('../lib/billing/index.ts')).runCancelRefundedSubscription(p, log),
  reconcile_refund: async (p, log) => (await import('../lib/billing/index.ts')).runReconcileRefund(p, log),
};
let stopped = false;
async function executeJob(job: any, log: any = console) {
  try { await handlers[job.type]?.(JSON.parse(job.payload), log); complete(job.id); }
  catch (e: any) { log.error?.({ job: job.id, type: job.type, attempts: job.attempts, err: e?.message }, 'job failed'); fail(job.id, String(e?.message ?? e).slice(0, 500), job.attempts, job.type); }
}
export async function workOnce(log: any = console): Promise<boolean> {
  const job = claim(); if (!job) return false;
  await executeJob(job, log);
  return true;
}
/** Claim and run a freshly-enqueued job immediately; on failure it remains queued with backoff for the worker. */
export async function runJobNow(id: number | bigint, log: any = console): Promise<boolean> {
  const job = claimById(id); if (!job) return false;
  await executeJob(job, log);
  return true;
}
export function startWorker(log: any = console) {
  const loop = async () => { while (!stopped) { const did = await workOnce(log).catch(() => false); if (!did) await new Promise((r) => setTimeout(r, 2000)); } };
  void loop();
  const tick = () => {
    try {
      enqueueDueScans();
      void import('../lib/reportMail.ts').then((m) => m.enqueueDueReports(enqueue)).catch((e) => log.error?.(e?.message));
      const day = new Date().toISOString().slice(0, 10);
      if (!get("SELECT 1 FROM jobs WHERE type = 'retention' AND created_at >= ?", day)) { enqueue('retention', {}); enqueue('apply_downgrades', {}); }
    } catch (e: any) { log.error?.(e?.message); }
  };
  tick(); setInterval(tick, 60_000).unref();
  log.info?.('worker + scheduler started');
}
export const stopWorker = () => { stopped = true; };

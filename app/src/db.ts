import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config.ts';

// Schema uses portable SQL (TEXT ids, ISO timestamps, INTEGER flags) so it maps 1:1 to Postgres.
const SCHEMA = `
CREATE TABLE IF NOT EXISTS waitlist (
  id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, token TEXT NOT NULL, created_at TEXT NOT NULL,
  confirmed_at TEXT, early_bird INTEGER NOT NULL DEFAULT 0, source_ip TEXT
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, password_hash TEXT, name TEXT, created_at TEXT NOT NULL, email_verified_at TEXT
);
CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TEXT NOT NULL, expires_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS login_tokens (token_hash TEXT PRIMARY KEY, email TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT);
CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, plan TEXT NOT NULL DEFAULT 'none', created_at TEXT NOT NULL,
  billing_customer_id TEXT, billing_subscription_id TEXT, subscription_status TEXT, current_period_end TEXT, pending_plan TEXT, cancel_at TEXT,
  oneoff_credits INTEGER NOT NULL DEFAULT 0,
  brand_name TEXT, brand_color TEXT, brand_logo_url TEXT
);
CREATE TABLE IF NOT EXISTS memberships (team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, role TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (team_id, user_id));
CREATE TABLE IF NOT EXISTS invites (token TEXT PRIMARY KEY, team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE, email TEXT NOT NULL, created_at TEXT NOT NULL, accepted_at TEXT);
CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY, team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE, name TEXT NOT NULL, origin TEXT NOT NULL,
  verify_token TEXT NOT NULL, verified_at TEXT, verify_method TEXT, created_at TEXT NOT NULL, next_scan_at TEXT, oneoff INTEGER NOT NULL DEFAULT 0,
  UNIQUE (team_id, origin)
);
CREATE TABLE IF NOT EXISTS scans (
  id TEXT PRIMARY KEY, site_id TEXT REFERENCES sites(id) ON DELETE CASCADE, kind TEXT NOT NULL, status TEXT NOT NULL,
  created_at TEXT NOT NULL, started_at TEXT, finished_at TEXT, pages_scanned INTEGER NOT NULL DEFAULT 0, page_limit INTEGER,
  critical INTEGER NOT NULL DEFAULT 0, serious INTEGER NOT NULL DEFAULT 0, moderate INTEGER NOT NULL DEFAULT 0, minor INTEGER NOT NULL DEFAULT 0,
  new_issues INTEGER, fixed_issues INTEGER, error TEXT, prev_hash TEXT, evidence_hash TEXT
);
CREATE INDEX IF NOT EXISTS scans_site ON scans(site_id, created_at);
CREATE TABLE IF NOT EXISTS scan_pages (scan_id TEXT NOT NULL REFERENCES scans(id) ON DELETE CASCADE, url TEXT NOT NULL, status INTEGER, error TEXT, PRIMARY KEY (scan_id, url));
CREATE TABLE IF NOT EXISTS scan_issues (
  id INTEGER PRIMARY KEY, scan_id TEXT NOT NULL REFERENCES scans(id) ON DELETE CASCADE, page_url TEXT NOT NULL, rule_id TEXT NOT NULL,
  impact TEXT NOT NULL, wcag TEXT, help TEXT NOT NULL, help_url TEXT, target TEXT NOT NULL, html TEXT, fingerprint TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS issues_scan ON scan_issues(scan_id);
-- Evidence trail is append-only for the app: issues and finished scans cannot be edited through normal writes
-- (a database administrator could still drop these triggers; the hash chain and off-site anchors make that detectable).
CREATE TRIGGER IF NOT EXISTS issues_no_update BEFORE UPDATE ON scan_issues BEGIN SELECT RAISE(ABORT, 'scan_issues are immutable'); END;
CREATE TRIGGER IF NOT EXISTS scans_no_update_done BEFORE UPDATE ON scans WHEN OLD.status IN ('done','failed') BEGIN SELECT RAISE(ABORT, 'finished scans are immutable'); END;
CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY, type TEXT NOT NULL, payload TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'queued', run_at TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0, locked_at TEXT, last_error TEXT, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS jobs_ready ON jobs(status, run_at);
CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY, scan_id TEXT NOT NULL REFERENCES scans(id) ON DELETE CASCADE, path TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS free_scan_hits (ip_hash TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS free_scan_hits_ip ON free_scan_hits (ip_hash, at);
CREATE TABLE IF NOT EXISTS billing_events (id TEXT PRIMARY KEY, type TEXT NOT NULL, received_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS manual_checks (
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE, criterion TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_checked' CHECK (status IN ('not_checked', 'pass', 'fail', 'na')), notes TEXT,
  assignee_id TEXT REFERENCES users(id) ON DELETE SET NULL, checked_by TEXT REFERENCES users(id) ON DELETE SET NULL, checked_at TEXT, updated_at TEXT NOT NULL,
  PRIMARY KEY (site_id, criterion)
);
CREATE TABLE IF NOT EXISTS manual_evidence (
  id TEXT PRIMARY KEY, site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE, seq INTEGER NOT NULL, criterion TEXT NOT NULL,
  status TEXT NOT NULL, notes TEXT, assignee_id TEXT, actor_id TEXT, created_at TEXT NOT NULL, scan_anchor TEXT, prev_hash TEXT, hash TEXT NOT NULL,
  UNIQUE (site_id, seq)
);
CREATE TRIGGER IF NOT EXISTS manual_evidence_no_update BEFORE UPDATE ON manual_evidence BEGIN SELECT RAISE(ABORT, 'manual evidence is append-only'); END;
CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY, team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE, name TEXT NOT NULL, contact_email TEXT, notes TEXT,
  created_at TEXT NOT NULL, UNIQUE(team_id, name)
);
CREATE TABLE IF NOT EXISTS report_schedules (
  id TEXT PRIMARY KEY, team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE, site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  recipients TEXT NOT NULL, frequency TEXT NOT NULL CHECK (frequency IN ('weekly','monthly')), locale TEXT NOT NULL DEFAULT 'en',
  active INTEGER NOT NULL DEFAULT 1, next_run_at TEXT, last_run_at TEXT, created_by TEXT REFERENCES users(id) ON DELETE SET NULL, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS report_schedules_due ON report_schedules(active, next_run_at);
CREATE TABLE IF NOT EXISTS report_deliveries (
  id TEXT PRIMARY KEY, team_id TEXT NOT NULL REFERENCES teams(id) ON DELETE CASCADE, site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  schedule_id TEXT REFERENCES report_schedules(id) ON DELETE SET NULL, scan_id TEXT, kind TEXT NOT NULL, recipient TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('sent','failed','skipped')), error TEXT, sent_by TEXT REFERENCES users(id) ON DELETE SET NULL, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS report_deliveries_site ON report_deliveries(site_id, created_at);
CREATE INDEX IF NOT EXISTS report_deliveries_team ON report_deliveries(team_id, created_at);
CREATE TABLE IF NOT EXISTS password_resets (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL, used_at TEXT, created_at TEXT NOT NULL);
`;

let _db: DatabaseSync | undefined;
export function db(): DatabaseSync {
  if (_db) return _db;
  if (config.dbPath !== ':memory:') mkdirSync(dirname(config.dbPath), { recursive: true });
  _db = new DatabaseSync(config.dbPath);
  _db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  _db.exec(SCHEMA);
  // Additive migrations (idempotent).
  for (const m of [
    "ALTER TABLE users ADD COLUMN locale TEXT", "ALTER TABLE waitlist ADD COLUMN locale TEXT", "ALTER TABLE waitlist ADD COLUMN site TEXT",
    // Stripe → provider-neutral billing columns (Paddle)
    "ALTER TABLE teams RENAME COLUMN stripe_customer_id TO billing_customer_id", "ALTER TABLE teams RENAME COLUMN stripe_subscription_id TO billing_subscription_id",
    "ALTER TABLE teams ADD COLUMN cancel_at TEXT", "DROP TABLE IF EXISTS stripe_events",
    // Admin-only: lets a team scan sites it does not own (demos). Set via SQL only; no UI toggles it.
    "ALTER TABLE teams ADD COLUMN verify_bypass INTEGER NOT NULL DEFAULT 0",
    // Admin-only complimentary plan: overrides the billed plan; billing webhooks and the downgrade job never change it. SQL only.
    "ALTER TABLE teams ADD COLUMN plan_override TEXT",
    // Crawl coverage per scan (JSON): sitemap/link discovery and skipped URLs by reason.
    "ALTER TABLE scans ADD COLUMN crawl TEXT",
    // Client workspaces (Agency): optional grouping of sites per agency client. Deleting a client keeps its sites.
    "ALTER TABLE sites ADD COLUMN client_id TEXT REFERENCES clients(id) ON DELETE SET NULL",
    "CREATE INDEX IF NOT EXISTS sites_client ON sites(client_id)",
    // Evidence hash scheme per scan (NULL = v1, see lib/evidence.ts). Old rows keep their scheme and stay verifiable.
    "ALTER TABLE scans ADD COLUMN hash_version INTEGER",
    // Launch invite (npm run waitlist:invite): when the invite went out, so a re-run never mails the same person twice.
    "ALTER TABLE waitlist ADD COLUMN invited_at TEXT",
    // Active team workspace per session (AF-05): survives across requests without dropping existing owned teams.
    "ALTER TABLE sessions ADD COLUMN team_id TEXT REFERENCES teams(id) ON DELETE SET NULL",
    // Per-send-instance + per-recipient state for report email retries and crash deduplication (AF-08).
    "ALTER TABLE report_deliveries ADD COLUMN run_id TEXT",
    "ALTER TABLE report_deliveries ADD COLUMN state TEXT",
    "CREATE UNIQUE INDEX IF NOT EXISTS report_deliveries_run_recipient ON report_deliveries(run_id, recipient) WHERE run_id IS NOT NULL",
    // Optional contrast measurements on new issues (axe color-contrast). Nullable; never UPDATE old rows.
    "ALTER TABLE scan_issues ADD COLUMN contrast_ratio REAL",
    "ALTER TABLE scan_issues ADD COLUMN contrast_expected REAL",
    "ALTER TABLE scan_issues ADD COLUMN contrast_fg TEXT",
    "ALTER TABLE scan_issues ADD COLUMN contrast_bg TEXT",
  ]) { try { _db.exec(m); } catch { /* already applied */ } }
  return _db;
}
export const now = () => new Date().toISOString();
export const get = <T = any>(sql: string, ...p: any[]) => db().prepare(sql).get(...p) as T | undefined;
export const all = <T = any>(sql: string, ...p: any[]) => db().prepare(sql).all(...p) as T[];
export const run = (sql: string, ...p: any[]) => db().prepare(sql).run(...p);
export function tx<T>(fn: () => T): T {
  db().exec('BEGIN IMMEDIATE');
  try { const r = fn(); db().exec('COMMIT'); return r; } catch (e) { db().exec('ROLLBACK'); throw e; }
}

#!/bin/bash
# Backup-restore drill: restores the newest backup into $DRILL_ROOT/restore-drill-<ts>, runs an isolated app (own network,
# own egress, localhost-only port 18787, MAILER=console, no Paddle/Resend keys, WORKER=0), verifies, then tears down.
set -euo pipefail
T0=$(date +%s); ts() { echo "[$(date -u +%H:%M:%S) +$(( $(date +%s) - T0 ))s] $*"; }
TS=$(date -u +%Y%m%dT%H%M%SZ)
APP_DIR="${APP_DIR:-/srv/allyfolio-mono/app}"
DRILL_ROOT="${DRILL_ROOT:-/root}"
DRILL_CHECK="${DRILL_CHECK:-/root/drill-check.mjs}"
HEALTH_RETRIES="${HEALTH_RETRIES:-60}"
HEALTH_INTERVAL_S="${HEALTH_INTERVAL_S:-1}"
REQUIRE_EXISTING_USER="${REQUIRE_EXISTING_USER:-0}"
D="$DRILL_ROOT/restore-drill-$TS"; NET="restore-drill-net-$TS"; APP="restore-drill-app-$TS"; EGR="restore-drill-egress-$TS"; PORT="${DRILL_PORT:-18787}"
cleanup() {
  rc=$?
  set +e
  ts "teardown (exit=$rc)"
  docker rm -f "$APP" "$EGR" >/dev/null 2>&1 || true
  docker network rm "$NET" >/dev/null 2>&1 || true
  if [ -n "$D" ] && [ -d "$D" ]; then rm -rf "$D"; fi
  ts "teardown done: dir_exists=$([ -e "$D" ] && echo yes || echo no)"
  exit "$rc"
}
trap cleanup EXIT
cd "$APP_DIR"
ts "backup service: $(docker compose ps backup --format '{{.Status}}')"
ts "backup dir listing (newest 5):"; ls -lt backups/ | head -6 || true
LATEST=$(ls -1t backups/allyfolio-*.db.gz 2>/dev/null | head -1 || true)
[ -n "$LATEST" ] || { ts "NO BACKUP FOUND"; exit 1; }
ts "latest backup: $LATEST ($(wc -c < "$LATEST" | tr -d ' ') bytes)"
mkdir -p "$D" && gunzip -c "$LATEST" > "$D/allyfolio.db" && chmod 777 "$D" && chmod 666 "$D/allyfolio.db"
ts "restored to $D/allyfolio.db ($(wc -c < "$D/allyfolio.db" | tr -d ' ') bytes)"
IMG=$(docker inspect --format '{{.Image}}' "$(docker compose ps -q app)")
[ -n "$IMG" ] || { ts "FAILED TO INSPECT APP IMAGE"; exit 1; }
ts "image: ${IMG:7:12}"
docker network create --internal=false "$NET" >/dev/null
docker run -d --name "$EGR" --network "$NET" --network-alias drill-egress -e EGRESS_PORT=3128 --memory 256m "$IMG" npx tsx src/egress/main.ts >/dev/null
docker run -d --name "$APP" --network "$NET" -p "127.0.0.1:$PORT:8787" --shm-size 1g --memory 3g -v "$D":/data \
  -e ENV_FILE=/nonexistent -e DATABASE_PATH=/data/allyfolio.db -e MAILER=console -e RESEND_API_KEY= -e BILLING_PROVIDER=none \
  -e PADDLE_ENV=sandbox -e PADDLE_API_KEY= -e PADDLE_WEBHOOK_SECRET= -e PADDLE_LIVE_API_KEY= -e PADDLE_LIVE_WEBHOOK_SECRET= -e SENTRY_DSN= \
  -e WORKER=0 -e SESSION_SECRET="drill-$(head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n')" -e "PUBLIC_APP_URL=http://127.0.0.1:$PORT" \
  -e ALLOW_PRIVATE_TARGETS=0 -e SCAN_PROXY=http://drill-egress:3128 "$IMG" >/dev/null
ts "drill containers started; waiting for health"
HEALTHY=0
for _ in $(seq 1 "$HEALTH_RETRIES"); do
  if curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then HEALTHY=1; break; fi
  sleep "$HEALTH_INTERVAL_S"
done
[ "$HEALTHY" = "1" ] || { ts "HEALTH CHECK TIMED OUT after ${HEALTH_RETRIES} attempts"; exit 1; }
ts "health: $(curl -fsS "http://127.0.0.1:$PORT/api/health")"
ts "prod containers untouched: $(docker compose ps --format '{{.Service}}={{.Status}}' | tr '\n' ' ')"
run_phase() { docker exec -i -e "PHASE=$1" "${@:2}" "$APP" node --input-type=module - < "$DRILL_CHECK"; }
OUT=$(run_phase counts)
echo "$OUT" | grep -v '^DRILL_EMAIL=' || true
EMAIL=$(echo "$OUT" | sed -n 's/^DRILL_EMAIL=//p')
if [ -n "$EMAIL" ]; then
  run_phase link -e "DRILL_EMAIL=$EMAIL"
  sleep 1
  TOKEN=$(docker logs "$APP" 2>&1 | grep -o 'login/callback?token=[A-Za-z0-9_-]*' | tail -1 | cut -d= -f2 || true)
  [ -n "$TOKEN" ] || { ts "FAILED TO CAPTURE MAGIC-LINK TOKEN FROM CONSOLE MAILER"; exit 1; }
  ts "magic link captured from console mailer: yes (token not printed)"
  run_phase callback -e "DRILL_TOKEN=$TOKEN"
else
  if [ "$REQUIRE_EXISTING_USER" = "1" ]; then
    ts "MAGIC-LINK CHECK FAILED: no existing user in restored database"
    exit 1
  fi
  ts "magic-link check SKIPPED (no existing user in restored database)"
fi
run_phase signup
ts "scan start"; run_phase scan -e SCAN_URL=https://example.com; ts "scan done"
RESEND_CALLS=$(docker logs "$APP" 2>&1 | grep -ci 'resend' || true)
ERR_COUNT=$(docker logs "$APP" 2>&1 | grep -c '"level":50' || true)
ts "outbound mail check: drill app has MAILER=console; resend calls in log: $RESEND_CALLS"
ts "drill app errors in log: $ERR_COUNT"
[ "$RESEND_CALLS" = "0" ] || { ts "UNEXPECTED RESEND LOGS IN DRILL"; exit 1; }
[ "$ERR_COUNT" = "0" ] || { ts "UNEXPECTED 50-LEVEL ERRORS IN DRILL APP LOG"; exit 1; }
ts "DRILL OK"

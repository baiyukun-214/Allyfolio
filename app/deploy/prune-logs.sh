#!/bin/sh
# Rotate non-empty Caddy active access.log via copytruncate (preserves Caddy's open file descriptor without restart)
# and prune archived log files older than MAX_AGE_HOURS (default 312h = 13d, so 24h daily rotation + 13d archive <= 14d max).
set -eu

LOG_DIR="${LOG_DIR:-/caddydata/logs}"
MAX_AGE_HOURS="${MAX_AGE_HOURS:-312}"
NOW="${NOW_EPOCH:-$(date +%s)}"
MAX_AGE_SECS=$((MAX_AGE_HOURS * 3600))

[ -d "$LOG_DIR" ] || exit 0

ACTIVE="$LOG_DIR/access.log"
if [ -s "$ACTIVE" ]; then
  if [ -n "${NOW_EPOCH:-}" ]; then
    STAMP="epoch-$NOW_EPOCH"
  else
    STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
  fi
  ARCHIVE="$LOG_DIR/access-daily-$STAMP.log"
  i=0
  while [ -e "$ARCHIVE" ]; do
    i=$((i + 1))
    ARCHIVE="$LOG_DIR/access-daily-$STAMP-$i.log"
  done
  cp "$ACTIVE" "$ARCHIVE"
  : > "$ACTIVE"
  echo "[logs] rotated $ACTIVE -> $ARCHIVE"
fi

file_mtime() {
  stat -c %Y "$1" 2>/dev/null || stat -f %m "$1"
}

pruned=0
for f in "$LOG_DIR"/access-*.log "$LOG_DIR"/access-*.log.gz "$LOG_DIR"/access.log.*; do
  [ -e "$f" ] || continue
  mtime="$(file_mtime "$f")"
  age=$((NOW - mtime))
  if [ "$age" -ge "$MAX_AGE_SECS" ]; then
    rm -f "$f"
    pruned=$((pruned + 1))
    echo "[logs] pruned $f (age=${age}s >= ${MAX_AGE_SECS}s)"
  fi
done

echo "[logs] check complete (pruned=$pruned, max_age_hours=$MAX_AGE_HOURS)"

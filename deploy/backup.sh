#!/usr/bin/env bash
set -euo pipefail

# ==========================================
# Daily Automated Backup Script (Zavix SQLite & PlanIT PostgreSQL)
# Stores compressed backups in /var/backups/vps/ with 14-day retention.
# Optional: if RCLONE_REMOTE is set (e.g. "r2:zavix-backups"), syncs off-server!
# ==========================================

BACKUP_ROOT="${BACKUP_ROOT:-/var/backups/vps}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
STAMP="$(date -u +%Y-%m-%d_%H%M%S)"
DEST="${BACKUP_ROOT}/${STAMP}"

mkdir -p "$DEST"
chmod 700 "$BACKUP_ROOT"

echo "[$(date -u +%FT%TZ)] Starting backup to ${DEST}..."

# 1. Zavix Web (SQLite + Uploads inside Docker volume zavix_data)
if docker ps --format '{{.Names}}' 2>/dev/null | grep -qx 'zavix-web'; then
  echo "▶ Backing up zavix-web /app/data..."
  docker exec zavix-web sh -c 'tar -czf - -C /app data' > "${DEST}/zavix-data.tar.gz"
  chmod 600 "${DEST}/zavix-data.tar.gz"
  echo "✓ Saved ${DEST}/zavix-data.tar.gz"
fi

# 2. PostgreSQL container (e.g. PlanIT AI)
PG_CONTAINER="$(docker ps --format '{{.Names}}' 2>/dev/null | grep -iE 'postgres|pg' | head -n 1 || true)"
if [ -n "$PG_CONTAINER" ]; then
  echo "▶ Backing up PostgreSQL from container ${PG_CONTAINER}..."
  docker exec "$PG_CONTAINER" sh -c 'pg_dumpall -U "${POSTGRES_USER:-postgres}"' | gzip -9 > "${DEST}/postgres-all.sql.gz"
  chmod 600 "${DEST}/postgres-all.sql.gz"
  echo "✓ Saved ${DEST}/postgres-all.sql.gz"
fi

# 3. Optional off-server sync via rclone (e.g., Cloudflare R2)
if [ -n "${RCLONE_REMOTE:-}" ] && command -v rclone >/dev/null 2>&1; then
  echo "▶ Syncing backup to ${RCLONE_REMOTE}..."
  rclone copy "$DEST" "${RCLONE_REMOTE}/$(hostname)/${STAMP}"
  echo "✓ Off-server sync complete"
fi

# 4. Prune old local backups
find "$BACKUP_ROOT" -mindepth 1 -maxdepth 1 -type d -mtime +"$RETENTION_DAYS" -exec rm -rf {} +
echo "[$(date -u +%FT%TZ)] Backup finished cleanly."

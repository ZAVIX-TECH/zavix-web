#!/usr/bin/env bash
set -euo pipefail

# ==========================================
# Zavix Technologies — VPS Deploy Script
# Target VPS: 5.222.123.204
# Usage:
#   VPS_USER=root ./deploy/deploy.sh
#   VPS_USER=ubuntu VPS_HOST=5.222.123.204 ./deploy/deploy.sh
# ==========================================

VPS_USER="${VPS_USER:-root}"
VPS_HOST="${VPS_HOST:-5.222.123.204}"
REMOTE_DIR="${REMOTE_DIR:-/opt/zavix-web}"

echo "▶ Syncing project to ${VPS_USER}@${VPS_HOST}:${REMOTE_DIR} ..."
ssh "${VPS_USER}@${VPS_HOST}" "mkdir -p ${REMOTE_DIR}"

rsync -avz --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude 'dist.zip' \
  --exclude '/data' \
  --exclude '.env' \
  ./ "${VPS_USER}@${VPS_HOST}:${REMOTE_DIR}/"

echo "▶ Building and starting containers on ${VPS_HOST} ..."
ssh "${VPS_USER}@${VPS_HOST}" "cd ${REMOTE_DIR} && \
  if [ ! -f .env ]; then \
    cp .env.example .env; \
    echo '⚠ Created .env from .env.example — set your owner credentials via server/reset-admin.mjs or .env.'; \
  fi && \
  docker compose up -d --build --remove-orphans && \
  docker compose ps"

echo "✓ Deployment complete!"
echo "  Check health: curl -fsS http://${VPS_HOST}/api/health"

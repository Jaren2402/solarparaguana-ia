#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../../.."

echo "[deploy] prj07-solar-paraguana-ia · puerto 18507"
npm ci --omit=dev --prefix backend
pm2 startOrReload infra-docs/01-servidor/nginx-pm2/ecosystem.config.cjs
pm2 save
echo "[deploy] listo. Verifica https://solar-paraguana.atd-latam.com/api/health"

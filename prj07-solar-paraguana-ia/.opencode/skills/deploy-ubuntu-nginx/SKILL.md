---
name: Deploy Ubuntu + Nginx + PM2
description: Despliegue del proyecto Solar Paraguaná IA en el puerto 18507
---

## Checklist

1. `infra-docs/01-servidor/nginx-pm2/nginx.conf` con `solar-paraguana.atd-latam.com`.
2. `proxy_pass http://127.0.0.1:18507`.
3. `ecosystem.config.cjs` con `name: prj07-solar-paraguana-ia`.
4. `npm ci --omit=dev` dentro de `backend/`.
5. `pm2 startOrReload` y `pm2 save`.
6. `curl -s https://solar-paraguana.atd-latam.com/api/health` responde 200.
7. Respaldo de `db_prj07_solar_paraguana` y SSL renovado.

## Señales de alerta

- Puerto distinto a 18507.
- `.env` versionado.
- Nginx apuntando a otro subdominio.

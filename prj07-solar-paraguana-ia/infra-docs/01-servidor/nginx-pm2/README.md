# Servidor · Solar Paraguaná IA

- Subdominio: `solar-paraguana.atd-latam.com`
- Puerto: `18507`
- Base: `db_prj07_solar_paraguana`

## Runbook

1. `bash deploy.sh` desde `infra-docs/01-servidor/nginx-pm2/`.
2. Copiar `nginx.conf` a `/etc/nginx/sites-available/`.
3. `nginx -t && systemctl reload nginx`.
4. `curl -s https://solar-paraguana.atd-latam.com/api/health`.
5. Revisar `pm2 logs prj07-solar-paraguana-ia`.

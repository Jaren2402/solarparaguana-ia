# Deploy local · Solar Paraguaná IA

1. Compilar el frontend (si existe):
   `npm run build -- --output-path ../backend/public`.
2. Verificar el health del subdominio:
   `node verify-public.mjs`.
3. Desplegar:
   `bash ../infra-docs/01-servidor/nginx-pm2/deploy.sh`.

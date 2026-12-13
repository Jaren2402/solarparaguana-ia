# Bitacora - prj07-solar-paraguana-ia (Solar Paraguaná IA)

## Identidad oficial (Semana 5-6, Estructura Monorepo UNEFA Falcon IA 2026)

- **Proyecto:** 07 - Solar Paraguaná IA
- **Carpeta oficial (monorepo):** `srv-testing-projects/prj07-solar-paraguana-ia/`
- **Raiz del proyecto (este repo):** `prj07-solar-paraguana-ia/`
- **Puerto PM2:** `18507`
- **Base de datos MongoDB:** `db_prj07_solar_paraguana`
- **Subdominio institucional:** `solar-paraguana.atd-latam.com`
- **Paquete Android (futuro):** `ve.edu.unefa.solarparaguana` (referencia de patron)

## Estado actual

- P1 backend + persistencia completo y verificado (2026-12-12), migrado a `prj07`.
- Stack: Node.js + Express 5 (ESM), MongoDB/Mongoose, Socket.IO, MCP/Telegram.
- Modulos: calculo energetico, OCR (borrador + confirmacion), cotizacion con inventario local (Coro/Punto Fijo), inventario, bot Telegram.
- Repo de trabajo: https://github.com/Jaren2402/solarparaguana-ia (rama main).
- URL publica (Railway, Avance 1, pendiente redeploy): https://solarparaguana-ia-production.up.railway.app

## Estructura local (actual)

- El proyecto vive en `prj07-solar-paraguana-ia/` (raiz limpia para copiar/pegar en el monorepo del profesor).
- Codigo backend funcional: `prj07-solar-paraguana-ia/backend/` (scaffold oficial + dominio solar, config 18507 / db_prj07_solar_paraguana).
- Memoria por fase: `memory/backend.md`, `memory/frontend.md`, `memory/mobile.md` (bitacora vigente).
- Frontend y movil: carpetas creadas como base para proximos avances.
- No se versionan `.env` ni `node_modules`; la plantilla es `backend/.env.example`.
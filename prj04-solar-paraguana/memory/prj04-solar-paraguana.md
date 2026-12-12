# Bitacora - prj04-solar-paraguana (SolarParaguana IA)

## Identidad oficial (Semana 5-6, Estructura Monorepo UNEFA Falcon IA 2026)

- **Proyecto:** 04 - SolarParaguana IA
- **Carpeta oficial (monorepo):** `srv-testing-projects/prj04-solar-paraguana/`
- **Raiz del proyecto (este repo):** `prj04-solar-paraguana/`
- **Puerto PM2:** `18504`
- **Base de datos MongoDB:** `db_prj04_solar`
- **Subdominio institucional:** `solar-paraguana.atd-latam.com`
- **Paquete Android (futuro):** `ve.edu.unefa.solarparaguanaia` (referencia de patron)

## Estado actual

- Backend Sprint 1 completo y entregado (Avance 1).
- Stack: Node.js + Express 5 (ESM), MongoDB/Mongoose, Socket.IO, MCP/Telegram.
- Modulos: calculo energetico, OCR (borrador + confirmacion), cotizacion con inventario local (Coro/Punto Fijo), inventario, bot Telegram.
- Repo de trabajo: https://github.com/Jaren2402/solarparaguana-ia (rama main).
- URL publica (Railway, Avance 1): https://solarparaguana-ia-production.up.railway.app

## Estructura local (actual)

- El proyecto vive en `prj04-solar-paraguana/` (raiz limpia para copiar/pegar en el monorepo del profesor).
- Codigo backend funcional: `prj04-solar-paraguana/backend/` (mismos modulos del Avance 1, con config oficial 18504 / db_prj04_solar).
- Memoria por fase: `memory/backend/`, `memory/frontend/`, `memory/movil/` (decisiones/errores del backend conservados).
- Frontend y movil: carpetas creadas como base para proximos avances.
- No se versionan `.env` ni `node_modules`; la plantilla es `backend/.env.example`.
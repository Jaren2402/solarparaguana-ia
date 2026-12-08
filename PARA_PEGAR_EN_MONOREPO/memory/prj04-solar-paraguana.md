# Bitacora - prj04-solar-paraguana (SolarParaguana IA)

## Identidad oficial (Semana 5-6, Estructura Monorepo UNEFA Falcon IA 2026)

- **Proyecto:** 04 - SolarParaguana IA
- **Carpeta oficial:** `srv-testing-projects/prj04-solar-paraguana/`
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

## Nota de estructura local

- `projects/backend/` se conserva intacto como referencia del Avance 1 entregado.
- `srv-testing-projects/prj04-solar-paraguana/` es la copia limpia alineada al estandar oficial (sin `.env`, sin `node_modules`, sin logs basura).
- Los valores oficiales (`18504`, `db_prj04_solar`) se aplicaron como defaults en la copia; en Railway el `PORT` lo inyecta la plataforma y `MONGO_URI` se configura por variable de entorno.
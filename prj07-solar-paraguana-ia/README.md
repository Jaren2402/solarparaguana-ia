# Solar Paraguaná IA

Proyecto 07 de 20 · `prj07-solar-paraguana-ia`
UNEFA Núcleo Falcón · Inteligencia Artificial (ESI-31153)

- **Dominio:** Dimensionamiento fotovoltaico y consumo energético en Paraguaná
- **Puerto:** 18507
- **Base de datos:** db_prj07_solar_paraguana
- **Subdominio:** solar-paraguana.atd-latam.com

## Arranque

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Health: `http://localhost:18507/api/health`.

Semilla de inventario: `npm run seed` (16 equipos entre Coro y Punto Fijo).

## Endpoints principales

| Método | Ruta | Auth |
|---|---|---|
| GET | `/api/health` | No |
| POST | `/api/auth/register` · `/api/auth/login` | No |
| GET | `/api/auth/me` | Bearer |
| GET | `/api/energy/constants` | No |
| POST | `/api/energy/calculate` · `/api/solar/calculate` · `/api/calculations` | Token opcional |
| GET | `/api/inventory` · `/api/inventories` | Bearer |
| POST | `/api/solar/ocr-parse` · `/api/solar/ocr-confirm` | No |
| POST | `/api/solar/quote` · `/api/quotes` | Token opcional |

## Módulos

- `backend/` — Node 26 + Express 5 + Mongoose + Zod + Socket.IO. API modular en `api/`, configuración en `config/`, conexión en `databases/`, archivos en `uploads/`.
- `frontend/` — Angular 22 Standalone + Signals + Bootstrap 5.3.
- `mobile/` — Kotlin MVVM + Retrofit.
- `infra-docs/` — `00-global`, `01-servidor`, `02-deploy-local`, `03-manuales-usuario`, `04-operacion`, `assets`, `_backups`, `_patches`, `otros`.
- `memory/` — bitácora por capa.

Lee `AGENTS.md` antes de escribir código.

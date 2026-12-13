# AGENTS.md · Solar Paraguaná IA

Proyecto **07** de 20 · `prj07-solar-paraguana-ia`
UNEFA Núcleo Falcón · Sede Coro · Inteligencia Artificial (ESI-31153)
Docente director: Ing. Leonel Antonio Córdova

## Identidad del proyecto

- **Dominio:** Dimensionamiento fotovoltaico y consumo energético en Paraguaná
- **Puerto exclusivo:** `18507` (rango 18501–18520)
- **Base de datos:** `db_prj07_solar_paraguana`
- **Subdominio de testing:** `solar-paraguana.atd-latam.com`
- **Paquete Kotlin:** `ve.edu.unefa.solarparaguana`

## Reglas de aislamiento

1. Este proyecto es autocontenido: su propio Git, su propia base y su propio puerto.
2. Nunca importes código de otro `prjXX-*` ni compartas `node_modules`.
3. Nunca cambies el puerto, la base ni el subdominio sin autorización del docente.
4. El `.env` real no se versiona; solo se versiona `.env.example`.
5. El frontend compila hacia `backend/public/` para el despliegue estático.

## Stack obligatorio (sin excepciones)

| Capa | Tecnología | Regla dura |
|---|---|---|
| Backend | Node.js 26 ESM + Express 5 | `"type": "module"`; prohibido `require()`. |
| Validación | Zod | Todo `POST`/`PUT` y toda salida de IA se valida con un schema Zod. |
| Base de datos | MongoDB + Mongoose | Solo la base asignada. Índices `2dsphere` para mapas y vectoriales para RAG. |
| Tiempo real | Socket.IO | Eventos con nombre en inglés y payload validado. |
| Frontend | Angular 22 Standalone + Signals + Bootstrap 5.3 | `signal()`, `computed()`, `effect()`; sin NgModules. Modo oscuro de alto contraste por defecto. |
| Móvil | Kotlin nativo + MVVM + Retrofit | `EncryptedSharedPreferences` para JWT; GPS/QR según dominio. |
| IA | Router-Worker + MCP + guardrails | Clasificador, RAG documental, herramientas operativas y alertas. |

Prohibido: Python para el backend, React, bases de datos compartidas y puertos fuera del rango 18501–18520.

## Protocolo de memoria (obligatorio)

Antes de tocar código, lee `AGENTS.md` y el archivo de la capa:

- `memory/backend.md` → modelos, rutas, Zod, RAG/MCP, Socket.IO.
- `memory/frontend.md` → componentes, Signals, estados, diseño.
- `memory/mobile.md` → pantallas Kotlin, Retrofit, permisos, APK.

Al terminar un cambio, agrega una viñeta con fecha:

```md
- 2027-01-13 · backend · Se agregó POST /api/orders con validación Zod y status booleano.
```

Sin entrada en `memory/`, la tarea no está terminada.

## Estructura obligatoria

```text
prj07-solar-paraguana-ia/
├── AGENTS.md
├── MEMORY.md
├── opencode.json
├── .gitignore
├── memory/
│   ├── backend.md
│   ├── frontend.md
│   └── mobile.md
├── .opencode/
│   ├── agents/
│   ├── commands/
│   ├── plugins/
│   └── skills/
├── infra-docs/
│   ├── README.md
│   ├── 00-global/
│   ├── 01-servidor/nginx-pm2/
│   ├── 02-deploy-local/
│   ├── 03-manuales-usuario/
│   ├── 04-operacion/
│   ├── assets/
│   ├── _backups/
│   ├── _patches/
│   └── otros/
├── backend/
│   ├── app.js
│   ├── bin/server.js
│   ├── api/
│   │   ├── index.js
│   │   ├── auth/
│   │   ├── users/
│   │   ├── health/
│   │   ├── uploads/
│   │   └── projects/
│   ├── config/
│   ├── databases/mongoDb/
│   ├── helpers/
│   ├── middlewares/
│   ├── microservices/
│   ├── cronjobs/
│   ├── seed/
│   ├── tests/
│   ├── uploads/
│   ├── assets/
│   ├── backups/
│   ├── public/
│   ├── .env
│   ├── .env.example
│   ├── ecosystem.config.cjs
│   ├── package.json
│   └── README.md
├── frontend/
└── mobile/
```

## Comandos

```bash
cd backend
npm install
npm run dev        # node --watch app.js
npm start          # producción
```

## Definición de terminado

- Arranca en el puerto `18507` y conecta a `db_prj07_solar_paraguana`.
- Cada endpoint `POST`/`PUT` valida con Zod y responde errores controlados.
- Cada schema tiene `status: Boolean`, `timestamps: true` e índices.
- `memory/backend.md` (y la capa tocada) tiene la entrada del cambio.
- README y `.env.example` actualizados.
- Sin `.env`, `node_modules`, `dist` ni `.jks` en Git.

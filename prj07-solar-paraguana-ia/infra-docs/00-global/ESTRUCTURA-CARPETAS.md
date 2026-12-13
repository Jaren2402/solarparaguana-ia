# Estructura de carpetas · Solar Paraguaná IA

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
│   │   ├── ESTRUCTURA-CARPETAS.md
│   │   ├── ARQUITECTURA.md
│   │   ├── MODELO-DATOS.md
│   │   ├── contratos-dominios/
│   │   ├── diagramas/
│   │   └── credenciales-notas/
│   ├── 01-servidor/
│   │   ├── nginx-pm2/
│   │   ├── capturas-img/
│   │   └── manuales-pdf/
│   ├── 02-deploy-local/
│   ├── 03-manuales-usuario/
│   ├── 04-operacion/
│   ├── assets/
│   ├── _backups/
│   ├── _patches/
│   └── otros/
├── backend/
│   ├── .env
│   ├── .env.example
│   ├── .env.prod
│   ├── .env.test
│   ├── .gitignore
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
│   ├── ecosystem.config.cjs
│   ├── ecosystem.config.example.cjs
│   ├── package.json
│   └── README.md
├── frontend/
└── mobile/
```

## Regla de aislamiento

- Puerto `18507` y base `db_prj07_solar_paraguana` son exclusivos.
- No se comparte código con otro `prjXX-*`.
- No se sube `node_modules`, `.env`, `dist`, `.jks` ni APK.

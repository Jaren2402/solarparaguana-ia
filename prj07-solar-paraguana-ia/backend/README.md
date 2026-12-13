# Backend · Solar Paraguaná IA

Node.js 26 ESM + Express 5 + Mongoose + Zod + Socket.IO.

- Puerto: `18507` (no cambiar).
- Base: `db_prj07_solar_paraguana`.
- Health: `GET http://localhost:18507/api/health`.

## Arranque

```bash
cp .env.example .env
npm install
npm run dev
```

## Estructura

```text
backend/
├── .env                  # local, no se versiona
├── .env.example
├── .env.prod
├── .env.test
├── .gitignore
├── app.js                # entrypoint
├── bin/server.js         # clase Server, estáticos y sockets
├── api/
│   ├── index.js          # monta los routers
│   ├── auth/             # auth.controller, router, schema, utils
│   ├── users/            # estudiante/docente: firstName, lastName, documentId, status
│   ├── health/
│   ├── uploads/          # multer + controller + router + utils
│   └── projects/         # proyecto: number, title, projectState, status, timestamps
├── config/               # env, config, default, development, production, roles
├── databases/mongoDb/    # connection.js
├── helpers/              # http-error, async-handler, generate-jwt
├── middlewares/          # validate-fields, validate-jwt, validate-roles, error
├── microservices/        # socket.js
├── cronjobs/             # tareas programadas (.keep)
├── seed/                 # carga inicial
├── tests/                # pruebas (.keep)
├── uploads/              # archivos subidos (.keep)
├── assets/               # recursos internos (.keep)
├── backups/              # respaldos (.keep)
├── public/               # build del frontend (.keep)
├── ecosystem.config.cjs
├── ecosystem.config.example.cjs
├── package.json
└── README.md
```

## Capas

`api/<dominio>/` agrupa modelo, controlador, router, schema Zod y utilidades. `config/` centraliza el entorno y los roles. `databases/` solo conecta. `helpers/` y `middlewares/` son transversales. `uploads/` guarda archivos y se sirve en `/uploads`.

Regla: ninguna ruta llama directamente a Mongoose ni a la IA; el controlador usa el modelo y el schema valida con Zod.

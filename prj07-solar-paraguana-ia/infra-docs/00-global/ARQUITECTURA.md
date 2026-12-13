# Arquitectura · Solar Paraguaná IA

Frontend (Angular 22) → Backend (Express 5) → MongoDB + IA.

- `api/` agrupa cada dominio: modelo, controlador, router, schema Zod y utilidades.
- `config/` centraliza entorno y roles.
- `databases/mongoDb/` solo conecta.
- `helpers/` y `middlewares/` son transversales.
- `uploads/` guarda archivos y se sirve en `/uploads`.

El backend valida con Zod, decide y persiste. El frontend solo presenta y solicita.

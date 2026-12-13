---
description: Auditar la estructura y los schemas del proyecto
agent: auditor-proyecto
---

Audita `prj07-solar-paraguana-ia`:

1. Verifica puerto 18507 y base db_prj07_solar_paraguana.
2. Revisa `backend/api/users/user.model.js` y `backend/api/projects/project.model.js`.
3. Comprueba `status`, `createdAt`, `updatedAt` e índices.
4. Revisa Zod en `POST`/`PUT`.
5. Reporta hallazgos por severidad y un veredicto.

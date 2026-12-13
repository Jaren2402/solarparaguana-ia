---
name: Backend Node 26 + Mongoose
description: Verifica el backend de Solar Paraguaná IA
---

## Checklist

1. `"type": "module"` y Node >= 26.
2. `api/<dominio>/` con modelo, controlador, router y schema Zod.
3. Todo schema: `status: { type: Boolean, default: true }` y `{ timestamps: true }`.
4. `createdAt` y `updatedAt` se generan solos; no se declaran a mano.
5. `status` es Boolean; el estado de negocio va en `projectState`.
6. `POST`/`PUT` validan con Zod.
7. `uploads/` y `public/` tienen `.keep`.

## Señales de alerta

- `backend/src/` en lugar de `backend/api/`.
- `deleteOne`, `findByIdAndDelete` o `deleteMany`.
- Campos en español o en snake_case.
- Falta `status` o `timestamps`.

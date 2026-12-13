---
name: Testing del proyecto
description: Pruebas mínimas de Solar Paraguaná IA
---

## Checklist

1. `GET /api/health` responde 200.
2. Un `POST` válido responde 201.
3. Un `POST` inválido responde 400 con `VALIDATION_ERROR`.
4. Un schema rechaza campos inválidos.
5. El arranque falla si falta una variable crítica.
6. El backend arranca en el puerto 18507.

## Comando

```bash
cd backend
npm run dev
curl -s http://localhost:18507/api/health
```

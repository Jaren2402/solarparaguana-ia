---
description: Compilar Angular hacia backend/public
---

Ejecuta:

```bash
cd frontend
npm run build -- --output-path ../backend/public
```

Verifica que `backend/public/index.html` exista y que el backend siga sirviendo `/api/health`.

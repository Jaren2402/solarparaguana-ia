# SolarParaguana IA (prj04)

API REST para dimensionamiento fotovoltaico (Falcon, Venezuela). Calcula consumo, paneles, inversor y banco de baterias, y emite cotizacion con inventario local (Coro / Punto Fijo).

- Stack: Node.js >= 26 (ESM), Express 5, MongoDB/Mongoose, Socket.IO, Zod.
- Puerto por defecto: 18504
- Base API: /api (Telegram/MCP: /microservices/telegram)

## Requisitos
- Node.js 26+ (segun backend/package.json engines)
- npm
- MongoDB (opcional para calcular; requerido para auth/inventario/cotizacion persistida)

## Instalacion y ejecucion
1. cd prj04-solar-paraguana/backend
2. npm install
3. copy .env.example .env
4. npm start (o npm run dev)

Variables principales (.env.example): PORT, MONGO_URI, CORS_ORIGIN, JWT_SECRET, JWT_EXPIRES_IN, RATE_LIMIT_*, TELEGRAM_BOT_TOKEN, MCP_SERVICE_TOKEN.

## Endpoints (resumen)
- POST /api/auth/register (No auth) - registro, devuelve JWT
- POST /api/auth/login (No auth) - login, devuelve JWT
- GET /api/auth/me (Bearer) - usuario actual
- GET /api/energy/constants (No) - constantes HSP/eficiencia/DoD
- POST /api/energy/calculate (No, token opcional) - calculo/dimensionamiento
- POST /api/solar/calculate (No, token opcional) - alias
- POST /api/solar/ocr-parse (No) - OCR (multipart/form-data, campo imagen)
- POST /api/solar/ocr-confirm (No) - confirmar OCR
- POST /api/solar/quote (No, token opcional) - cotizacion con stock Coro/Punto Fijo
- GET /api/inventory (Bearer) - inventario (filtros warehouse, category, onlyAvailable)
- GET /microservices/telegram/health (No) - estado conector

Notas de seguridad/validacion:
- CORS restringido por CORS_ORIGIN.
- Rate limit en /api.
- Validacion de payloads con Zod.
- Errores JSON consistentes + manejo central.
- /api/inventory requiere JWT. Calculo/OCR/cotizacion quedan publicos para no romper flujo web/MCP; si se envia token se valida.
- Sin MONGO_URI: el calculo funciona; auth/inventario y persistencia de cotizacion no.

## Ejemplo rapido (calculo)
POST http://localhost:18504/api/energy/calculate
Body JSON: {"equipment":[{"name":"Nevera","powerW":150,"quantity":1,"hoursPerDay":24,"type":"GENERAL"}],"autonomyDays":1,"technology":"LITIO"}

## Estructura
- backend/ API + MCP/Telegram
- frontend/ (pendiente Angular; se servira desde backend/public/)
- context/, memory/, documentos/, evidence/, postman/

## Pruebas
- Smoke manual: levantar servidor y probar GET /api/energy/constants y POST /api/energy/calculate.
- Contratos: context/api_contracts.md.
- Postman: postman/SolarParaguana.postman_collection.json (actualizar baseUrl/token para auth).

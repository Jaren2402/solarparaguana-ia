# memory/backend.md · Solar Paraguaná IA

## Backend · Node 26 ESM + Express 5 + Mongoose + Zod

Bitácora técnica de la capa. Cada cambio termina con una viñeta fechada.

## Bitácora

- 2026-12-08 · backend · Se creó el esqueleto del proyecto 07.
- 2026-12-12 · backend · Migración a `prj07-solar-paraguana-ia` (puerto 18507, base `db_prj07_solar_paraguana`) sobre el scaffold oficial. Se portó el dominio solar: cálculo energético, OCR, cotización, inventario, MCP/Telegram y seeder de 16 equipos. Auth canónica (`firstName/lastName/documentId/passwordHash`) con roles `admin/technician/client`; errores `{ message, code }`; rate limit; `status` + `timestamps` + índices en los modelos.
- 2026-12-12 · backend · Cierre de consistencia: schemas de usuarios alineados a `admin/technician/client`, roles `teacher` reemplazados por `technician` en rutas, MCP con `role: 'client'`, validación Zod en el body del OCR y en la subida de archivos, y `multer` retirado a favor de `express-fileupload` (un solo parser multipart).

## Modelos Mongoose

- `User` (`users`): `firstName`, `lastName`, `documentId`, `email`, `passwordHash` (select false), `role` (`admin|technician|client`), `sectionId`, `phone`, `status`, `timestamps`. El primer usuario registrado es `admin`.
- `Inventory` (`inventory`): `sku`, `category` (`panel|inverter|battery|accessory`), `brand`, `model`, `capacity {value, unit}`, `nominalVoltageV`, `price {amount, currency}`, `stock {warehouse, available}`, `status`, `timestamps`. Índice `{ category, stock.warehouse, status }`.
- `QuoteProject` (`quotes`): `quoteCode`, `calculationId`, `userId` (ref `User`), `state`, `validUntil`, `warehouses`, `items[]`, `budget`, `quotable`, `observations`, `status`, `timestamps`. Índice `{ calculationId, createdAt }`.

## Rutas Express 5

- `GET /api/health`
- `POST /api/auth/register` · `POST /api/auth/login` · `GET /api/auth/me`
- `GET /api/energy/constants`
- `POST /api/energy/calculate` · `POST /api/solar/calculate` · `POST /api/calculations` (alias)
- `GET /api/inventory` · `GET /api/inventories` (Bearer)
- `POST /api/solar/ocr-parse` · `POST /api/solar/ocr-confirm`
- `POST /api/solar/quote` · `POST /api/quotes`
- `GET|POST /api/users`, `GET|POST /api/projects`, `GET|POST /api/uploads`
- `/microservices/telegram/*` (webhook, health, MCP tools)

## Validación Zod

- `api/auth/auth.schema.js`: `registerSchema`, `loginSchema`.
- `api/solar/solar.validation.js`: `calculateSchema`, `confirmOcrSchema`, `quoteSchema`, `inventoryQuerySchema`.
- `middlewares/validate.js` (body/query) y `middlewares/validate-fields.js` (oficial) responden `{ message, code: 'VALIDATION_ERROR', issues }`.

## Seguridad

- JWT con expiración (`JWT_EXPIRES_IN`), bcryptjs, Helmet, CORS restringido por `CORS_ORIGIN`, rate limit global en `/api` (120 req/min) y `validateJwt`/`validateRoles`.

## IA / RAG / MCP

- `microservices/solar-mcp.service.js`: conector Telegram + herramientas MCP (inventario, cálculo, cotización, salud). Sin `TELEGRAM_BOT_TOKEN` el bot queda desactivado y el servidor sigue activo.
- `microservices/socket.js`: Socket.IO con CORS desde `CORS_ORIGIN`.

## IA del dominio

- El cálculo fotovoltaico es determinístico y valida con Zod; el OCR entrega un borrador que el usuario confirma antes de cotizar (guardrail humano en el flujo).

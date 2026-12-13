# memory/backend.md - Memoria de fase backend (prj04-solar-paraguana)

> Consolidado de decisiones y soluciones del backend. Historial preservado de la fase backend.

## Estado actual (correcciones Avance 1)

- **Identidad oficial:** `prj04-solar-paraguana`, puerto `18504`, BD `db_prj04_solar` (plataforma + PDF). **No** cambiar a prj07/18507/db_prj07 aunque el feedback lo mencione.
- **Hecho:** `engines >=26`; CORS por `CORS_ORIGIN`; rate limit `/api`; `errorHandler` central; Zod en rutas; schemas en inglés con `status` Boolean + `timestamps` (`User`, `QuoteProject`, `Inventory`); seeder actualizado; `calculator.controller.js` y `solar_mcp.service.js` alineados al esquema nuevo; JWT (`/api/auth/register|login|me`); `GET /api/inventory` protegido (Bearer); cálculo/OCR/quote públicos con token opcional.
- **Pendiente:** `opencode.json` + `.opencode/`; prueba real con Mongo (`register -> login -> me -> inventory -> quote`); consistencia de contratos/Postman/README; deploy Railway + evidencia + ZIP limpio; frontend Angular (preguntar antes de tocar código).
- **Método de trabajo:** ver `AGENTS.md` sección 0 (eficiencia).
- **Verificación con Mongo local (2026-12-12):** seed 16 equipos OK; register/login/me OK; `GET /api/inventory` 16 (panel=2, onlyAvailable=false=16); calculate OK; quote OK (1510 USD, 3 items) y **persistida** (`quotes: 1`). Bug corregido: `validateQuery` asignaba `req.query` (getter en Express 5) → ahora `Object.defineProperty`; booleanos de query con `preprocess` (evita que `'false'` sea `true`).

## Decisiones de arquitectura

## 2026-11-22 — Despliegue del backend en Railway con MongoDB Atlas

- Se usa el **proyecto existente** de Railway (`sparkling-blessing`) agregando la API como
  tercer servicio, para conservar los dos servicios del proyecto anterior. El plan Free solo
  permite 1 proyecto con 3 servicios.
- URL pública: `https://solarparaguana-ia-production.up.railway.app`.
- Root Directory `projects/backend`; Railway detecta Node 20 y ejecuta `npm start`.
  `engines` se relajó de `>=26` a `>=20` para que el build sea aceptado.
- Se usa el cluster gratuito **M0** de Atlas (`Cluster0`, base `solarparaguana_ia`) y el
  usuario dedicado `solar_user` con rol `readWriteAnyDatabase`. Network Access ya tenía
  `0.0.0.0/0` activo.
- La carga del inventario se hace **al arrancar** (`seedInventory({ disconnect: false })`)
  porque la UI de Railway no persistió el Pre-Deploy Command. El seeder es idempotente por
  `sku` y usa la conexión Mongo existente, sin desconectarla.
- Verificado desde la nube: `/api/inventory` devuelve 16 equipos y `/api/solar/quote`
  devuelve 3865 USD. La PC local no puede salir por el puerto 27017, por eso la prueba
  definitiva se hizo en Railway.

## 2026-11-21 — Módulo `api/solar`: OCR y cotización local

- **OCR (POST /api/solar/ocr-parse):** se usa `express-fileupload` (middleware global) y
  extracción por expresiones regulares sobre el texto libre recibido en `texto` o el nombre
  de archivo, sin motor OCR externo. Cada campo devuelve `confianza`, `requiereRevision` y
  el borrador queda en `pendiente_confirmacion`. La confirmación
  (POST /api/solar/ocr-confirm) es obligatoria antes de calcular con `origen: 'OCR'`;
  el cálculo consume `ocrId` y construye el equipo detectado.
- **Cotización (POST /api/solar/quote):** los cálculos se guardan en memoria (`calculoId`)
  y la selección de equipos usa los statics `findDisponibles` y `agruparPorEquipo` del
  modelo `Inventory`, filtrando por Coro/Punto Fijo, capacidad ≥ recomendada y stock > 0.
  Se calcula subtotal por ítem y presupuesto total en una sola moneda; sin stock se
  responde `409 SIN_STOCK_LOCAL` con sugerencia.
- **Entrega de imágenes:** se montó `express.static('/uploads')` antes del fallback SPA
  para que `imagenUrl` sea accesible. Los borradores y cálculos son temporales (Map);
  persistir en MongoDB es un trabajo futuro.

## 2026-11-21 — Microservicio MCP de Telegram y seeder de inventario

- El controlador solar expone ahora funciones puras `calcularDimensionamiento()` y
  `cotizarCalculo()` (además de `SolarError`); los handlers Express son envoltorios
  delgados. Así el bot reutiliza exactamente las mismas fórmulas sin HTTP interno.
- `microservices/solar_mcp.service.js` usa `fetch` directo a la Bot API (sin nueva
  dependencia), long polling opcional y rutas `/microservices/telegram/*` según
  `api_contracts.md`. Sin `TELEGRAM_BOT_TOKEN` el bot se desactiva con `health.degraded`
  y el proceso HTTP sigue arriba. El presupuesto se omite con aviso legible si MongoDB
  no está conectado o falta stock.
- Conversión declarada para BTU: `W_eléctricos = BTU/h ÷ 3.412 ÷ COP 3.0`, redondeado
  a 50 W. Es una estimación orientativa que se explicita en las observaciones del mensaje.
- `seeders/inventory.seeder.js` hace `bulkWrite` con `upsert` por `sku` (campo añadido al
  modelo), por lo que es idempotente. Los inversores se guardan en kVA para compararlos
  directamente con `S_inv = kW / FP`; las baterías de referencia del bot son Felicity
  48 V 100 Ah.
- `bin/server.js` conecta MongoDB de forma no bloqueante y monta el router MCP; un fallo
  de conexión o de Telegram nunca impide que el servidor escuche.

## 2026-11-22 — Cierre del Sprint 1: estructura, contrato y robustez

- **Estructura `AGENTS.md`:** la conexión Mongo se movió a `databases/mongodb.js`, el
  fallback a `middlewares/notFound.js` y el formato de error a
  `helpers/respuestas.js`. `bin/server.js` quedó como orquestador delgado
  (`database()`, `middlewares()`, `routes()`, `publics()`, `listen()`). Se crearon
  `assets/`, `logs/`, `scripts/`, `public/`, `uploads/images` y `uploads/documents`
  con `.gitkeep` para que la estructura sea entrega-compatible.
- **Compatibilidad de contrato:** `POST /api/solar/calculate` es alias de
  `/api/energy/calculate` y la respuesta incluye, sin romper el formato anterior,
  `status: "ok"`, `localQuote: null` y el bloque
  `calculation: { totalKwhDay, recommendedInverterKva, totalPanels, batteryBankAh }`
  exigido por el Manual Maestro (subprompt 0.1.1 / Prompt 4.1 Kotlin).
  `context/api_contracts.md` se alineó con las rutas realmente implementadas.
- **Limpieza de entrega:** se eliminaron `backup.doc` (plantilla Word vacía) y
  `ecosystem.cofig,js` (vacío y mal nombrado), reemplazados por
  `ecosystem.config.cjs`. Se añadió `.gitignore` que excluye `.env` y permite solo
  `.env.example`. Se agregó `npm run seed`. El URI por defecto del seeder se
  corregió a `solarparaguana_ia` para coincidir con el entorno real.
- **PM2:** `ecosystem.config.cjs` usa `name: 'solarparaguana'`, puerto `18512`,
  `fork`, 1 instancia y logs en `logs/`. La plantilla se conserva como respaldo:
  el despliegue de producción se realizó en Railway (raíz `projects/backend`),
  con MongoDB Atlas y URL pública verificados el 23/11/2026. Railway inyecta
  el puerto, por lo que no reemplaza a PM2 en esta entrega.

## Errores y soluciones

## 2026-11-22 — Atlas no conectaba desde la PC pero sí desde Railway

- **Síntoma:** `mongoose.connect` fallaba con "Could not connect to any servers in your MongoDB Atlas cluster... IP isn't whitelisted", aunque `0.0.0.0/0` estaba activo y la IP pública coincidía.
- **Diagnóstico:** DNS SRV resuelve los 3 nodos y la IP es correcta, pero `Test-NetConnection` al puerto 27017 daba `False`. El bloqueo era de la red local/ISP, no de Atlas.
- **Solución:** no cambiar Atlas; verificar la conexión desde Railway, que sale por otra red. Confirmado: `/api/inventory` devolvió 16 equipos leídos desde Atlas.
- **Prevención:** antes de responsabilizar a la whitelist, probar DNS SRV y puerto 27017; si el puerto está bloqueado, usar el despliegue para validar.

## 2026-11-22 — Pre-Deploy Command de Railway no se persistió

- **Síntoma:** el inventario quedaba vacío (200 con `items: []`) aunque el campo "Pre-deploy Command" parecía configurado. Al recargar Settings, los campos de Build/Start/Pre-deploy/Healthcheck volvían a mostrar el texto de "agregar".
- **Causa:** los cambios escritos por script en esos campos no eran registrados por el estado del formulario de Railway; el banner "Apply N changes" no los incluía. El root directory sí se guardó.
- **Solución:** cargar el inventario al arrancar en producción desde `index.js` con `seedInventory({ disconnect: false })`, y hacer que el seeder reutilice la conexión Mongoose existente (`readyState === 1`) y no la cierre. Idempotente por `sku`.
- **Verificación:** tras el push, `/api/inventory` devolvió 16 equipos y `/api/solar/quote` devolvió 3865 USD.
- **Prevención:** para ajustes en UI de Railway, confirmar el valor después de recargar la página; si no persiste, mover la lógica al código de la app.

## 2026-11-22 — Rutas del microservicio Telegram se colgaban

- **Síntoma:** `GET /microservices/telegram/health` y `GET /microservices/telegram/mcp/tools` nunca respondían (timeout / `ECONNRESET`). El resto de `/api` funcionaba normal.
- **Causa:** `solar_mcp.service.js` exporta por defecto la fábrica `createTelegramRouter`, no una instancia de `Router`. En `bin/server.js` se montó la función directamente con `app.use('/microservices/telegram', telegramRoutes)`. Express la invocaba como middleware, la función creaba un router nuevo y nunca llamaba a `next()`, dejando la petición pendiente para siempre. En cambio, `solar.routes.js` sí exporta un `Router` y por eso `/api` funcionaba.
- **Solución:** importar la fábrica con su nombre real y **invocarla** al montarla:
  `import createTelegramRouter, { startTelegramPolling } from '../microservices/solar_mcp.service.js';`
  `this.app.use('/microservices/telegram', createTelegramRouter());`
- **Verificación:** tras el parche, `/health` debe devolver `200` con `status: "degraded"` cuando no hay `TELEGRAM_BOT_TOKEN`, y `/mcp/tools` debe devolver `200` con el catálogo de herramientas.
- **Prevención:** al montar un módulo nuevo, comprobar si el `export default` es una instancia de `Router` o una fábrica; si es fábrica, siempre invocarla con `()`.

## 2026-11-22 — Fallback SPA devolvía ENOENT en rutas API

- **Síntoma:** cualquier ruta inexistente (por ejemplo `/api/ruta-inexistente`) caía en `res.sendFile(public/index.html)`. Como el frontend aún no está compilado, Express registraba `ENOENT ... public\index.html` y devolvía una página HTML de error, poco útil para una API.
- **Causa:** el fallback `app.get('/*path', ...)` asumía que el estático del frontend siempre existía y no distinguía peticiones de API.
- **Solución:** en `bin/server.js`, dentro de `publics()`, responder `404` JSON con `code: RUTA_NO_ENCONTRADA` para rutas que empiecen por `/api` o `/microservices`, y `404` JSON con `code: FRONTEND_NO_DISPONIBLE` cuando no exista `public/index.html`. Se importó `fs` para comprobar la existencia del archivo antes de `sendFile`.
- **Verificación:** rutas API inexistentes devuelven JSON legible y el log del servidor ya no registra `ENOENT`.
- **Nota:** cuando se compile Angular en Sprint 2, el mismo fallback servirá `index.html` sin cambios.

## 2026-11-22 — OCR con imagen fallaba por `__dirname` en ESM

- **Síntoma:** `POST /api/solar/ocr-parse` **con imagen** devolvía un HTML 500 con
  `ReferenceError: __dirname is not defined`. Sin imagen sí respondía el `400`
  legible de `ARCHIVO_REQUERIDO`, por eso el fallo pasó desapercibido en las
  pruebas iniciales.
- **Causa:** `api/solar/calculator.controller.js` es un módulo ESM y usaba
  `__dirname` para construir la ruta `uploads/images`. En ESM esa variable global
  no existe (solo en CommonJS).
- **Solución:** importar `fileURLToPath` de `url` y definir
  `const __dirname = path.dirname(fileURLToPath(import.meta.url));`.
- **Verificación:** el smoke test sube una imagen fixture y espera `201` con el
  borrador en `pendiente_confirmacion`; luego confirma y calcula con `origen: OCR`.
- **Prevención:** en archivos ESM usar siempre `import.meta.url` para rutas.
  `node --check` valida sintaxis, pero **no detecta** variables no definidas que
  solo se evalúan en tiempo de ejecución: por eso es necesario ejercitar también
  el camino con datos reales (subir una imagen, no solo omitirla).

## 2026-11-24 — Auditoría previa a la entrega: confirmación OCR y herramienta MCP

- **Síntoma 1:** `POST /api/solar/ocr-confirm` con `confirmado: false` devolvía
  `200` y marcaba el borrador como `confirmado`, violando `api_contracts.md`
  (exige `422`). El smoke test no lo detectaba porque omitía ese campo.
- **Causa 1:** `confirmarOCR` validaba los campos numéricos pero nunca leía
  `req.body.confirmado`.
- **Solución 1:** rechazar explícitamente `confirmado === false` con
  `422 OCR_NO_CONFIRMADO` antes de cambiar el estado del borrador. El smoke test
  ahora envía `confirmado: true` y se añadió `verificar-correcciones.mjs`.
- **Síntoma 2:** `POST /microservices/telegram/mcp/tools/calcular` devolvía
  `resultado: null` y el texto de ayuda aunque recibiera `argumentos.equipos`.
- **Causa 2:** la herramienta solo pasaba `args.texto` a `procesarSolicitud`.
- **Solución 2:** delegar a `calcularDimensionamiento` cuando llegan `ocrId`,
  `equipos` o `consumoMensualKWh`, y conservar el texto como último recurso.
  El `inputSchema` de `calcular` ahora declara esos argumentos.
- **Adicional:** `traceId` se añadió a los errores del fallback 404 y del
  microservicio mediante `responderErrorLegible`, que antes solo estaba en el
  controlador solar.
- **Verificación:** local `15/15` en el smoke test y `2/2` en
  `verificar-correcciones.mjs`. Evidencia en `evidence/`.
- **Prevención:** cuando el contrato defina un campo de intención (como
  `confirmado`), probar explícitamente el valor negativo; y verificar cada
  herramienta MCP con los argumentos de su `inputSchema`, no solo con texto.

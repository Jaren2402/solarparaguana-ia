# MEMORY.md · Solar Paraguaná IA

## Estado

- Última actualización: 2026-12-12
- Versión: 0.2.0
- Estado: P1 backend + persistencia completo y verificado con MongoDB local.
- Puerto: `18507` · Base: `db_prj07_solar_paraguana` · Subdominio: `solar-paraguana.atd-latam.com`

## Decisiones

- 2026-12-08: se adopta la estructura oficial de `suite-unefa-2027`.
- 2026-12-08: se reserva el puerto `18507` y la base `db_prj07_solar_paraguana`.
- 2026-12-12: se migra desde `prj04` al `prj07` usando el scaffold oficial como base y se porta encima el dominio solar.
- 2026-12-12: roles canónicos en inglés `admin`, `technician`, `client`.
- 2026-12-12: las rutas canónicas son plurales (`/api/inventories`, `/api/quotes`, `/api/calculations`) y las anteriores quedan como alias.

## Endpoints

- `GET /api/health` → estado del servicio y de la base de datos.
- `POST /api/auth/register|login` → JWT; `GET /api/auth/me` → perfil.
- `GET /api/energy/constants` → constantes de Falcón.
- `POST /api/energy/calculate` → dimensionamiento fotovoltaico.
- `GET /api/inventory` / `GET /api/inventories` → stock Coro/Punto Fijo (Bearer).
- `POST /api/solar/ocr-parse|ocr-confirm` → borrador y confirmación de factura.
- `POST /api/solar/quote` / `POST /api/quotes` → cotización persistida.

## Verificación P1 (2026-12-12)

- Seed: 16 equipos (Coro 10 · Punto Fijo 6).
- Auth: register → primer usuario `admin`; login y `me` OK.
- Inventario: 401 sin token, 16 equipos con token; filtro `category=panel` → 2.
- Cálculo: nevera 150 W / 24 h → 2 paneles.
- Cotización: 1510 USD · 3 ítems, persistida en `quotes`.

## Pendientes

- [ ] Frontend Angular 22 con Signals y Bootstrap 5.3 (P2, 27/01/2027).
- [ ] Pantallas Kotlin MVVM + Retrofit y APK.
- [ ] Despliegue en `solar-paraguana.atd-latam.com` y evidencia de producción.

## Próximo paso

- P2: definir componentes Angular y consumir los endpoints existentes.

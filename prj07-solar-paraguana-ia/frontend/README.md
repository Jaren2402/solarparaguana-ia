# Frontend · Solar Paraguaná IA

Angular 22 Standalone + Signals + Bootstrap 5.3 (modo oscuro de alto contraste por defecto).

## Crear el proyecto

```bash
npx @angular/cli@22 new frontend --standalone --style=scss --routing --skip-git
cd frontend
npm install bootstrap@5.3
```

## Estructura esperada

```text
frontend/src/app/
├── core/          # servicios singleton, interceptores, guards
├── shared/        # componentes y pipes reutilizables
├── features/      # una carpeta por dominio
└── app.routes.ts
```

## Reglas

- Componentes standalone, sin NgModules.
- Estado con `signal()`, `computed()` y `effect()`.
- Cuatro estados en cada vista: carga, vacío, error y éxito.
- Contraste AA (4.5:1) y foco visible.
- La API se consume por un servicio; nunca se escribe la URL base dentro del componente.

## Build

```bash
npm run build -- --output-path ../backend/public
```

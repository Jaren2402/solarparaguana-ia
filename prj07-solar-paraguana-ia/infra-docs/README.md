# infra-docs · Solar Paraguaná IA

Infraestructura, despliegue, manuales y activos del proyecto **prj07-solar-paraguana-ia**.

## Contenido

| Carpeta | Para qué sirve |
|---|---|
| `00-global/` | Estructura de carpetas, arquitectura, modelo de datos, contratos y diagramas. |
| `01-servidor/nginx-pm2/` | Server block de Nginx, PM2 y runbook del puerto 18507. |
| `02-deploy-local/` | Compilación local, verificación del subdominio y despliegue. |
| `03-manuales-usuario/` | Manual de usuario y su generador. |
| `04-operacion/` | Incidentes y respaldos operativos. |
| `assets/` | Logos e imágenes del proyecto. |
| `_backups/` | Respaldos de configuraciones previas. |
| `_patches/` | Parches aplicados. |
| `otros/` | Utilidades sueltas. |

## Flujo recomendado

```text
1. Desarrollar en local
2. Compilar:   pwsh 02-deploy-local/deploy-local.ps1
3. Verificar:  node 02-deploy-local/verify-public.mjs
4. Desplegar:  bash 01-servidor/nginx-pm2/deploy.sh
```

## Reglas

- **No** guardar secretos aquí: ni `.env`, ni certificados, ni llaves.
- El `.env` real vive en `backend/.env` y no se versiona.
- El dominio y el puerto se verifican en `suite-unefa-2027/MEMORY.md`.

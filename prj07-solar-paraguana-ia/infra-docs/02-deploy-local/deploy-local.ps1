param(
  [string]$Project = "prj07-solar-paraguana-ia"
)

Write-Host "== $Project =="
Write-Host "1) Compilar frontend (si existe)"
Write-Host "   cd ..\..\frontend; npm run build -- --output-path ..\backend\public"
Write-Host "2) Verificar subdominio"
Write-Host "   node .\verify-public.mjs"
Write-Host "3) Desplegar"
Write-Host "   bash ..\infra-docs\01-servidor\nginx-pm2\deploy.sh"

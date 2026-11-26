# Script de arranque diario - HabeasPH (Con Tunel Fijo Cloudflare Service: arco-ph2)
Set-Location "D:\AgenteProteccionDeDatos"

Write-Host "1. Verificando contenedores Docker (PostgreSQL + n8n)..." -ForegroundColor Cyan
docker compose up -d

Write-Host "2. Verificando servicio del tunel fijo Cloudflare (cloudflared)..." -ForegroundColor Cyan
$cf = Get-Service -Name "cloudflared" -ErrorAction SilentlyContinue
if ($cf -and $cf.Status -ne "Running") {
    Start-Service "cloudflared"
}

Write-Host "3. Iniciando servidor web local de la Consola HITL en puerto 8080..." -ForegroundColor Green
Write-Host "   - Consola HITL: http://localhost:8080/frontend/panel_arco_hitl.html" -ForegroundColor Yellow
Write-Host "   - n8n Publico:  https://arco.admincopropiedad.online" -ForegroundColor Yellow
python -m http.server 8080

# Start all 3 development instances (Windows PowerShell)
# Run from project root: .\scripts\start-instances.ps1

Write-Host "Starting HA Cloud Application instances..." -ForegroundColor Cyan

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

# Ensure .env exists
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example" -ForegroundColor Yellow
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot'; `$env:PORT=3001; `$env:INSTANCE_NAME='app1'; npm run dev -- -p 3001"
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot'; `$env:PORT=3002; `$env:INSTANCE_NAME='app2'; npm run dev -- -p 3002"
Start-Sleep -Seconds 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot'; `$env:PORT=3003; `$env:INSTANCE_NAME='app3'; npm run dev -- -p 3003"

Write-Host "Instances starting on ports 3001, 3002, 3003" -ForegroundColor Green
Write-Host "Start Nginx separately: nginx -c nginx/nginx.conf -p ." -ForegroundColor Yellow

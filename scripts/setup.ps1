# Full project setup script (Windows)
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

Write-Host "=== HA Cloud Application Setup ===" -ForegroundColor Cyan

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env file" -ForegroundColor Green
}

Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install

Write-Host "Generating Prisma client..." -ForegroundColor Yellow
npx prisma generate

Write-Host "Pushing database schema..." -ForegroundColor Yellow
npx prisma db push

Write-Host "Seeding database..." -ForegroundColor Yellow
npm run db:seed

Write-Host ""
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "Next steps:"
Write-Host "  1. npm run dev          (single instance)"
Write-Host "  2. .\scripts\start-instances.ps1  (3 instances)"
Write-Host "  3. nginx -c nginx/nginx.conf -p . (load balancer on :8080)"

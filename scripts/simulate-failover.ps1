# Simulate instance failure for failover testing
# Usage: .\scripts\simulate-failover.ps1 -Instance app2

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet("app1","app2","app3")]
    [string]$Instance
)

$portMap = @{ app1 = 3001; app2 = 3002; app3 = 3003 }
$port = $portMap[$Instance]

Write-Host "Simulating failure for $Instance on port $port..." -ForegroundColor Red

# Stop PM2 process if running
pm2 stop "ha-$Instance" 2>$null

# Kill process on port
$conn = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($conn) {
    $conn | ForEach-Object {
        Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
    }
    Write-Host "Stopped process on port $port" -ForegroundColor Yellow
} else {
    Write-Host "No process found on port $port" -ForegroundColor Gray
}

Write-Host ""
Write-Host "Failover test steps:" -ForegroundColor Cyan
Write-Host "1. Ensure Nginx is running on port 8080"
Write-Host "2. curl http://localhost:8080/api/health (should route to healthy instance)"
Write-Host "3. Check admin dashboard for failover logs"
Write-Host "4. Restart: pm2 restart ha-$Instance"

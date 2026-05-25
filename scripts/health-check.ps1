# Health check all instances and load balancer
param([string]$BaseUrl = "http://localhost:8080")

$instances = @(
    @{ Name = "app1"; Url = "http://localhost:3001/api/health" },
    @{ Name = "app2"; Url = "http://localhost:3002/api/health" },
    @{ Name = "app3"; Url = "http://localhost:3003/api/health" },
    @{ Name = "nginx"; Url = "$BaseUrl/api/health" }
)

foreach ($inst in $instances) {
    try {
        $response = Invoke-RestMethod -Uri $inst.Url -TimeoutSec 5
        $status = $response.data.status
        Write-Host "[OK] $($inst.Name): $status" -ForegroundColor Green
    } catch {
        Write-Host "[FAIL] $($inst.Name): $($_.Exception.Message)" -ForegroundColor Red
    }
}

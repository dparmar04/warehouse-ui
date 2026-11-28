# Runner script to start API and UI servers, wait for readiness, execute Playwright, and stop servers
$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$workspaceRoot = Split-Path -Parent $scriptDir
$apiDir = Join-Path $workspaceRoot "warehouse-api"
$uiDir = Join-Path $workspaceRoot "warehouse-ui"

# Default test credentials if not already set in environment
if (-not $env:EVAL_ADMIN_USERNAME) { $env:EVAL_ADMIN_USERNAME = "demo_admin" }
if (-not $env:EVAL_ADMIN_PASSWORD) { $env:EVAL_ADMIN_PASSWORD = "TestAdminPassword1234!" }
if (-not $env:EVAL_AUDITOR_USERNAME) { $env:EVAL_AUDITOR_USERNAME = "demo_auditor" }
if (-not $env:EVAL_AUDITOR_PASSWORD) { $env:EVAL_AUDITOR_PASSWORD = "TestAuditorPassword1234!" }
if (-not $env:EVAL_TECHNICIAN_USERNAME) { $env:EVAL_TECHNICIAN_USERNAME = "demo_technician" }
if (-not $env:EVAL_TECHNICIAN_PASSWORD) { $env:EVAL_TECHNICIAN_PASSWORD = "TestTechPassword1234!" }

if (-not $env:UI_BASE_URL) { $env:UI_BASE_URL = "http://127.0.0.1:5173" }
if (-not $env:API_BASE_URL) { $env:API_BASE_URL = "http://127.0.0.1:8000" }
if (-not $env:PLAYWRIGHT_JSON_OUTPUT_FILE) { $env:PLAYWRIGHT_JSON_OUTPUT_FILE = "test-results/results.json" }

Write-Host "Cleaning up any stale processes on ports 8000 and 5173..."
Get-NetTCPConnection -LocalPort 5173,8000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Start-Sleep -Milliseconds 500

Write-Host "Ensuring database demo data is seeded..."
& "$apiDir\venv\Scripts\python.exe" "$apiDir\manage.py" seed_demo

Write-Host "Starting Django API Server on 127.0.0.1:8000..."
$apiProcess = Start-Process -FilePath "$apiDir\venv\Scripts\python.exe" `
    -ArgumentList "`"$apiDir\manage.py`" runserver 127.0.0.1:8000 --noreload" `
    -WorkingDirectory $apiDir `
    -PassThru -NoNewWindow

Write-Host "Starting Vite UI Server on 127.0.0.1:5173..."
$uiProcess = Start-Process -FilePath "npx.cmd" `
    -ArgumentList "vite", "--host", "127.0.0.1", "--port", "5173", "--strictPort" `
    -WorkingDirectory $uiDir `
    -PassThru -NoNewWindow

$testExitCode = 1
try {
    Write-Host "Waiting for API readiness at http://127.0.0.1:8000/health/ ..."
    $apiReady = $false
    for ($i = 0; $i -lt 30; $i++) {
        try {
            $resp = Invoke-WebRequest -Uri "http://127.0.0.1:8000/health/" -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($resp.StatusCode -eq 200) {
                $apiReady = $true
                break
            }
        } catch {}
        Start-Sleep -Milliseconds 500
    }
    if (-not $apiReady) {
        throw "API server failed to become ready on http://127.0.0.1:8000/health/ within 15 seconds."
    }
    Write-Host "API Server is healthy and responding."

    Write-Host "Waiting for UI readiness at http://127.0.0.1:5173/ ..."
    $uiReady = $false
    for ($i = 0; $i -lt 30; $i++) {
        try {
            $resp = Invoke-WebRequest -Uri "http://127.0.0.1:5173/" -UseBasicParsing -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($resp.StatusCode -eq 200) {
                $uiReady = $true
                break
            }
        } catch {}
        Start-Sleep -Milliseconds 500
    }
    if (-not $uiReady) {
        throw "UI server failed to become ready on http://127.0.0.1:5173/ within 15 seconds."
    }
    Write-Host "UI Server is healthy and responding."

    Write-Host "Executing Playwright E2E Test Suite..."
    Set-Location $uiDir
    & npx.cmd playwright test
    $testExitCode = $LASTEXITCODE
} finally {
    Write-Host "Stopping background servers..."
    if ($apiProcess -and -not $apiProcess.HasExited) {
        Stop-Process -Id $apiProcess.Id -Force -ErrorAction SilentlyContinue
    }
    if ($uiProcess -and -not $uiProcess.HasExited) {
        Stop-Process -Id $uiProcess.Id -Force -ErrorAction SilentlyContinue
    }
}

exit $testExitCode

# Avesta Android RAT — Web UI preview (no Electron needed)
# Builds the React/TS renderer and serves it, then opens the default browser.

$ErrorActionPreference = "Stop"
cd $PSScriptRoot

Write-Host "==> Building renderer ..." -ForegroundColor Cyan
npm run build:renderer
if ($LASTEXITCODE -ne 0) { Write-Host "Build failed" -ForegroundColor Red; exit 1 }

Write-Host "==> Serving on http://localhost:4173 ..." -ForegroundColor Cyan
$proc = Start-Process -FilePath "npm.cmd" -ArgumentList "exec","vite","--","preview","--port","4173","--strictPort" -WorkingDirectory $PSScriptRoot -PassThru -WindowStyle Hidden

Start-Sleep -Seconds 4
try {
    $r = Invoke-WebRequest -Uri "http://localhost:4173" -UseBasicParsing -TimeoutSec 10
    Write-Host "HTTP $($r.StatusCode) — UI is up." -ForegroundColor Green
    Start-Process "http://localhost:4173"
} catch {
    Write-Host "Server check failed: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "Press Enter to stop the preview server."
Read-Host
Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue

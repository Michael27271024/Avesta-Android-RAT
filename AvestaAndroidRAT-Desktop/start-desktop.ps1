# Avesta Android RAT — build + desktop launch (no extra console behind)
$ErrorActionPreference = "Stop"
cd $PSScriptRoot

Get-Process -Name "electron" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "==> Building ..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { Write-Host "Build failed" -ForegroundColor Red; exit 1 }

$electron = Join-Path $PSScriptRoot "node_modules\electron\dist\electron.exe"
if (-not (Test-Path $electron)) { Write-Host "Electron binary missing" -ForegroundColor Red; exit 1 }

Write-Host "==> Launching Avesta Android RAT ..." -ForegroundColor Green
# Start-Process detaches the app from this console window.
Start-Process -FilePath $electron -ArgumentList "." -WorkingDirectory $PSScriptRoot

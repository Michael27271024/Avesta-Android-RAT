# Avesta Android RAT — build + desktop launch (no extra console behind)
$ErrorActionPreference = "Continue"
cd $PSScriptRoot

Get-Process -Name "electron" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "==> Building ..." -ForegroundColor Cyan
$build = npm run build 2>&1 | Out-String
if ($LASTEXITCODE -ne 0) { Write-Host "Build failed" -ForegroundColor Red; Write-Host $build; exit 1 }

$electron = Join-Path $PSScriptRoot "node_modules\electron\dist\electron.exe"
if (-not (Test-Path $electron)) { Write-Host "Electron binary missing" -ForegroundColor Red; exit 1 }

Write-Host "==> Launching Avesta Android RAT ..." -ForegroundColor Green
Start-Process -FilePath $electron -ArgumentList "." -WorkingDirectory $PSScriptRoot

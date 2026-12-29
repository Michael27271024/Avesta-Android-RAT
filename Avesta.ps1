# ============================================================
#  Avesta Android RAT — unified launcher (root, portable)
#  Resolves everything relative to this script. No hardcoded
#  absolute paths, so it works from any location on any machine
#  with Node.js installed.
#
#  Usage:
#    powershell -ExecutionPolicy Bypass -File .\Avesta.ps1
#    .\Avesta.ps1 -Mode web
#    .\Avesta.ps1 -BuildOnly
#    .\Avesta.ps1 -SkipBuild
#    .\Avesta.ps1 -Admin        # self-elevate (firewall / ports)
#
#  Privilege: if this script is launched elevated, the app runs
#  elevated; otherwise it runs with normal rights. Use -Admin
#  to force elevation when needed.
# ============================================================
[CmdletBinding()]
param(
    [ValidateSet("desktop", "web")]
    [string]$Mode = "desktop",
    [switch]$BuildOnly,
    [switch]$SkipBuild,
    [switch]$KeepOpen,
    [switch]$Admin
)

$ErrorActionPreference = "Stop"

# --- resolve project relative to THIS file (portable) ---
$Root = $PSScriptRoot
$Project = Join-Path $Root "AvestaAndroidRAT-Desktop"
if (-not (Test-Path (Join-Path $Project "package.json"))) {
    Write-Host "[Avesta] ERROR: AvestaAndroidRAT-Desktop not found next to launcher." -ForegroundColor Red
    exit 1
}
Set-Location $Project

function Test-Admin {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($identity)
    return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

# --- optional self-elevation (only when -Admin requested) ---
if ($Admin -and -not (Test-Admin)) {
    $argList = "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`" -Mode $Mode"
    if ($BuildOnly) { $argList += " -BuildOnly" }
    if ($SkipBuild) { $argList += " -SkipBuild" }
    if ($KeepOpen) { $argList += " -KeepOpen" }
    $argList += " -Admin"
    Start-Process powershell.exe -ArgumentList $argList -Verb RunAs
    exit 0
}

Write-Host "[Avesta] Mode : $Mode" -ForegroundColor Cyan
if (Test-Admin) { Write-Host "[Avesta] Elevation : admin" -ForegroundColor Yellow }

# --- dependencies ---
if (-not (Test-Path (Join-Path $Project "node_modules"))) {
    Write-Host "[Avesta] Installing dependencies ..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[Avesta] npm install failed." -ForegroundColor Red
        exit 1
    }
}

# --- build ---
if (-not $SkipBuild) {
    Write-Host "[Avesta] Building ..." -ForegroundColor Cyan
    if ($Mode -eq "desktop") { npm run build } else { npm run build:renderer }
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[Avesta] Build failed." -ForegroundColor Red
        exit 1
    }
}

if ($BuildOnly) {
    Write-Host "[Avesta] Build complete." -ForegroundColor Green
    exit 0
}

# --- launch (inherits current privilege automatically) ---
if ($Mode -eq "desktop") {
    $electron = Join-Path $Project "node_modules\electron\dist\electron.exe"
    if (-not (Test-Path $electron)) {
        Write-Host "[Avesta] Electron binary missing (run npm install)." -ForegroundColor Red
        exit 1
    }
    Get-Process -Name "electron" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
    Write-Host "[Avesta] Launching desktop app ..." -ForegroundColor Green
    Start-Process -FilePath $electron -ArgumentList "." -WorkingDirectory $Project
}
else {
    Write-Host "[Avesta] Serving on http://localhost:4173 ..." -ForegroundColor Green
    $proc = Start-Process -FilePath "npm.cmd" `
        -ArgumentList "exec", "vite", "--", "preview", "--port", "4173", "--strictPort" `
        -WorkingDirectory $Project -PassThru -WindowStyle Hidden
    Start-Sleep -Seconds 4
    try {
        $r = Invoke-WebRequest -Uri "http://localhost:4173" -UseBasicParsing -TimeoutSec 10
        Write-Host "[Avesta] HTTP $($r.StatusCode) - UI is up." -ForegroundColor Green
        Start-Process "http://localhost:4173"
    }
    catch {
        Write-Host "[Avesta] Server check failed: $($_.Exception.Message)" -ForegroundColor Yellow
    }
    if ($KeepOpen) {
        Read-Host "Press Enter to stop the preview server"
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    }
}

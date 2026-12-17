# ============================================================
#  Avesta Android RAT - Build & Run helper
#  Usage:
#    .\run-debug.ps1            # Debug build + run
#    .\run-debug.ps1 -Config Release   # Release build + run
#    .\run-debug.ps1 -BuildOnly        # only build, don't run
# ============================================================

param(
    [string]$Config = "Debug",
    [switch]$BuildOnly
)

$root = "c:\Users\Avesta\Desktop\Avesta Android RAT\SpyNote V6.4 Source"
$proj = Join-Path $root "SpyNote V6.4\SpyNote V6.4\SpyNote V6.4.vbproj"
$out  = Join-Path $root "SpyNote V6.4\SpyNote V6.4\bin\$Config"
$exe  = Join-Path $out "Avesta Android RAT.exe"

Write-Host "==> Building ($Config) ..." -ForegroundColor Cyan

# Kill any running instance so the exe is not locked
Get-Process -Name "Avesta Android RAT" -ErrorAction SilentlyContinue |
    Stop-Process -Force -ErrorAction SilentlyContinue

dotnet msbuild $proj /t:Build "/p:Configuration=$Config" /v:m /nologo

if ($LASTEXITCODE -ne 0) {
    Write-Host "!! Build FAILED" -ForegroundColor Red
    exit 1
}

Write-Host "==> Build OK." -ForegroundColor Green

if ($BuildOnly) {
    Write-Host "==> Output: $exe"
    exit 0
}

Write-Host "==> Running Avesta Android RAT ..." -ForegroundColor Cyan
Start-Process -FilePath $exe -WorkingDirectory (Split-Path $exe)
Write-Host "==> Launched from: $out"

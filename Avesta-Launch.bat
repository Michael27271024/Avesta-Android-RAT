@echo off
setlocal EnableExtensions

REM ============================================================
REM  Avesta launcher - portable. Works from any location,
REM  on any machine. Resolves everything relative to this
REM  batch file (%~dp0). No hardcoded paths.
REM ============================================================

REM  Base directory = folder that contains THIS batch file.
set "ROOT=%~dp0"

REM  Locate the desktop project folder. Prefer the standard
REM  name at the root; fall back to a recursive search so it
REM  keeps working if the folder is moved/renamed.
set "PROJECT="

if exist "%ROOT%AvestaAndroidRAT-Desktop\start-desktop.ps1" (
    set "PROJECT=%ROOT%AvestaAndroidRAT-Desktop"
) else (
    for /d %%D in ("%ROOT%*") do (
        if exist "%%D\start-desktop.ps1" (
            if not defined PROJECT set "PROJECT=%%D"
        )
    )
)

if not defined PROJECT (
    echo [ERROR] Could not find a folder containing start-desktop.ps1
    echo         inside "%ROOT%"
    echo.
    pause
    exit /b 1
)

echo [Avesta] Project found: "%PROJECT%"
cd /d "%PROJECT%"

REM  Run the PowerShell launcher. %errorlevel% from the final
REM  command is preserved for callers.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\start-desktop.ps1"
set "EXITCODE=%errorlevel%"

cd /d "%ROOT%"
exit /b %EXITCODE%

@echo off
setlocal
REM Avesta - portable root launcher shim (double-click friendly).
REM Delegates all arguments to Avesta.ps1 located next to this file.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Avesta.ps1" %*
set "EXITCODE=%errorlevel%"
exit /b %EXITCODE%

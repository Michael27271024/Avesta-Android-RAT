' Launch Avesta Android RAT as Administrator
' Opens an elevated PowerShell that runs start-desktop.ps1

Dim shell
Set shell = CreateObject("Shell.Application")

Dim scriptPath
scriptPath = "C:\Users\Avesta\Desktop\Avesta Android RAT\SpyNote V6.4 Source\AvestaAndroidRAT-Desktop\start-desktop.ps1"

Dim cmd
cmd = "powershell.exe -NoProfile -ExecutionPolicy Bypass -Command ""& { Set-Location '" & _
      "C:\Users\Avesta\Desktop\Avesta Android RAT\SpyNote V6.4 Source\AvestaAndroidRAT-Desktop'; & '" & _
      scriptPath & "' }"""

shell.ShellExecute "powershell.exe", "-NoProfile -ExecutionPolicy Bypass -Command """ & cmd & """", "", "runas", 1

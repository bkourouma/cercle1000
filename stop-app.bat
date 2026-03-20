@echo off
setlocal

cd /d "%~dp0"
set "REPO_DIR=%CD%"

echo [INFO] Arret des processus Cercle1000...

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
"$repo = $env:REPO_DIR; " ^
"$ports = @(3000, 3001); " ^
"foreach ($port in $ports) { " ^
"  $pids = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique; " ^
"  foreach ($pid in $pids) { " ^
"    try { Stop-Process -Id $pid -Force -ErrorAction Stop; Write-Host ('[INFO] Port ' + $port + ' libere (PID ' + $pid + ')'); } catch {} " ^
"  } " ^
"}; " ^
"Get-CimInstance Win32_Process -Filter \"name = 'node.exe'\" | " ^
"  Where-Object { $_.CommandLine -and $_.CommandLine -like ('*' + $repo + '*') } | " ^
"  ForEach-Object { " ^
"    try { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop; Write-Host ('[INFO] Processus node arrete (PID ' + $_.ProcessId + ')'); } catch {} " ^
"  }"

echo [INFO] Arret termine.
exit /b 0

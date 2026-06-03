@echo off
setlocal

cd /d "%~dp0"

if not exist "package.json" (
  echo [ERROR] package.json introuvable dans %cd%
  exit /b 1
)

if not exist "node_modules" (
  echo [INFO] node_modules introuvable. Installation des dependances...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install a echoue.
    exit /b 1
  )
)

echo [INFO] Lancement de l'application Cercle1000...
echo [INFO] URL attendue: http://localhost:3001
start "Cercle1000 Dev Server" cmd /k "cd /d ""%~dp0"" && npm run dev"

echo [INFO] Serveur de dev lance dans une nouvelle fenetre.
exit /b 0

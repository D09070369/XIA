@echo off
title Sistema TEL - Iniciando servicios

echo.
echo  ============================================================
echo   SISTEMA TEL - UAT FIT 2026
echo  ============================================================
echo.

if not exist "backend\.env" (
    echo  [ERROR] No se encontro backend\.env
    echo          Ejecuta setup.bat primero.
    pause
    exit /b 1
)

if not exist "backend\node_modules" (
    echo  [ERROR] Dependencias del backend no instaladas.
    echo          Ejecuta setup.bat primero.
    pause
    exit /b 1
)

if not exist "frontend\node_modules" (
    echo  [ERROR] Dependencias del frontend no instaladas.
    echo          Ejecuta setup.bat primero.
    pause
    exit /b 1
)

echo  [+] Verificando MySQL...
sc query MySQL >nul 2>&1
if not errorlevel 1 goto mysql_ok
sc query MySQL80 >nul 2>&1
if not errorlevel 1 goto mysql_ok
sc query MySQL84 >nul 2>&1
if not errorlevel 1 goto mysql_ok
echo  [AVISO] No se detecto el servicio MySQL automaticamente.
echo          Asegurate de que MySQL este corriendo antes de continuar.
pause
:mysql_ok
echo  [OK] MySQL detectado

echo  [+] Verificando Ollama...
curl -s --max-time 2 http://localhost:11434 >nul 2>&1
if errorlevel 1 (
    echo  [+] Iniciando Ollama...
    start "Ollama" /min cmd /k "ollama serve"
    timeout /t 3 /nobreak >nul
    echo  [OK] Ollama iniciado
) else (
    echo  [OK] Ollama ya estaba corriendo
)

echo  [+] Aplicando migraciones...
cd backend
call npx prisma migrate deploy >nul 2>&1
echo  [OK] Base de datos lista
cd ..

echo  [+] Iniciando backend...
start "Backend TEL :4000" cmd /k "cd /d "%~dp0backend" && npm run dev"

timeout /t 3 /nobreak >nul

echo  [+] Iniciando frontend...
start "Frontend TEL :5173" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 4 /nobreak >nul

echo  [+] Abriendo navegador...
start "" "http://localhost:5173"

echo.
echo  ============================================================
echo   Sistema iniciado
echo.
echo   Backend  ->  http://localhost:4000
echo   Frontend ->  http://localhost:5173
echo.
echo   Para detener: cierra las ventanas de Backend y Frontend
echo  ============================================================
echo.
pause

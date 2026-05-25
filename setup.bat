@echo off
title Sistema TEL - Configuracion inicial

echo.
echo  ============================================================
echo   SISTEMA TEL - Configuracion inicial (ejecutar solo 1 vez)
echo  ============================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Node.js no esta instalado o no esta en el PATH.
    echo          Descargalo en https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do echo  [OK] Node.js %%v detectado

where ollama >nul 2>&1
if errorlevel 1 (
    echo  [AVISO] Ollama no encontrado. El modulo LLM no funcionara sin el.
    echo          Descargalo en https://ollama.com
) else (
    echo  [OK] Ollama detectado
)

if not exist "backend\.env" (
    copy "backend\.env.example" "backend\.env" >nul
    echo  [OK] backend\.env creado
    echo.
    echo  *** IMPORTANTE ***
    echo  Se abrira el archivo .env para que ingreses tu
    echo  contrasena de MySQL. Guardalo y cierra el Bloc de notas.
    echo  ******************
    echo.
    notepad "backend\.env"
    echo  Presiona cualquier tecla cuando hayas guardado el archivo...
    pause >nul
) else (
    echo  [OK] backend\.env ya existe
)

echo.
echo  [+] Instalando dependencias del backend...
cd backend
call npm install
if errorlevel 1 (
    echo  [ERROR] Fallo npm install en backend
    pause
    exit /b 1
)
echo  [OK] Dependencias del backend instaladas

echo.
echo  [+] Instalando dependencias del frontend...
cd ..\frontend
call npm install
if errorlevel 1 (
    echo  [ERROR] Fallo npm install en frontend
    pause
    exit /b 1
)
echo  [OK] Dependencias del frontend instaladas
cd ..

echo.
echo  [+] Generando cliente Prisma...
cd backend
call npx prisma generate
if errorlevel 1 (
    echo  [ERROR] Fallo prisma generate
    pause
    exit /b 1
)
echo  [OK] Cliente Prisma generado

echo.
echo  [+] Creando tablas en MySQL...
echo      Asegurate de que MySQL este corriendo.
echo      Presiona cualquier tecla para continuar...
pause >nul
call npx prisma migrate dev --name init
if errorlevel 1 (
    echo  [ERROR] Fallo la migracion. Verifica que MySQL este corriendo
    echo          y que la contrasena en backend\.env sea correcta.
    pause
    exit /b 1
)
echo  [OK] Tablas creadas

echo.
echo  [+] Cargando datos de demo...
call npm run db:seed
if errorlevel 1 (
    echo  [ERROR] Fallo el seed
    pause
    exit /b 1
)
cd ..

echo.
echo  ============================================================
echo   Configuracion completada. Usa iniciar.bat para arrancar.
echo  ============================================================
echo.
pause

@echo off
setlocal ENABLEDELAYEDEXPANSION

REM Root of the repo (directory of this script) then go up one level
set SCRIPT_DIR=%~dp0
pushd "%SCRIPT_DIR%.." >NUL

if "%1"=="" goto :usage

REM Check pnpm availability
where pnpm >NUL 2>&1
if errorlevel 1 (
  echo Error: pnpm is not installed. See https://pnpm.io/installation
  popd
  exit /b 1
)

if /I "%1"=="install" goto :install
if /I "%1"=="build" goto :build
if /I "%1"=="dev" goto :dev
if /I "%1"=="help" goto :usage
if /I "%1"=="-h" goto :usage
if /I "%1"=="--help" goto :usage

echo Unknown command: %1
goto :usage

:install
echo Installing clients dependencies...
pnpm -C clients install || goto :error
echo Installing server dependencies...
pnpm -C server install || goto :error
echo Install completed.
goto :end

:build
echo Building clients...
pnpm -C clients build || goto :error
echo Building server...
pnpm -C server build || goto :error
echo Build completed.
goto :end

:dev
echo Starting server (watch)...
start "server" cmd /c "pnpm -C server start:dev"
echo Starting clients (vite dev)...
start "clients" cmd /c "pnpm -C clients dev"
echo Dev servers started. Server: http://localhost:3009  ^|  Client: http://localhost:5173
echo Use the spawned windows to stop each process.
goto :end

:usage
echo Usage: scripts\run-workflow.bat ^<command^>
echo.
echo Commands:
echo   install   Install dependencies for clients and server
echo   build     Build clients and server
echo   dev       Run clients and server in development mode
echo.
echo Examples:
echo   scripts\run-workflow.bat install
echo   scripts\run-workflow.bat build
echo   scripts\run-workflow.bat dev
goto :end

:error
echo.
echo Failed. See logs above.
popd
exit /b 1

:end
popd
endlocal
exit /b 0



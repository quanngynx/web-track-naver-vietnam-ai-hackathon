@echo off
REM Deploy Both Projects to Vercel
echo Deploying Both Projects to Vercel...

REM Check if Vercel CLI is installed
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Vercel CLI is not installed. Installing...
    pnpm i -g vercel
)

REM Deploy Server first
echo Deploying Server Project...
call scripts\deploy-server.bat

REM Wait a moment for server deployment
echo Waiting for server deployment to complete...
timeout /t 10 /nobreak >nul

REM Deploy Client
echo Deploying Client Project...
call scripts\deploy-client.bat

echo All deployments completed!
echo Check your Vercel dashboard for both deployment URLs
pause

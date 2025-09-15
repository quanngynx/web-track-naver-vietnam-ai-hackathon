@echo off
REM Deploy Client Project to Vercel
echo Deploying Client Project to Vercel...

REM Navigate to client directory
cd clients

REM Check if Vercel CLI is installed
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Vercel CLI is not installed. Installing...
    pnpm i -g vercel
)

REM Check if project is linked to Vercel
if not exist ".vercel\project.json" (
    echo Linking project to Vercel...
    vercel link
)

REM Build the project
echo Building client project...
pnpm run build

REM Deploy to Vercel
echo Deploying to Vercel...
vercel --prod

echo Client deployment completed!
echo Check your Vercel dashboard for the deployment URL
pause

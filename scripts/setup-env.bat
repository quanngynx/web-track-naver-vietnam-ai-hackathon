@echo off
REM Setup Environment Variables for Both Projects
echo Setting up environment variables...

REM Check if Vercel CLI is installed
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Vercel CLI is not installed. Installing...
    pnpm i -g vercel
)

REM Server Environment Variables
echo Setting up server environment variables...
cd server

REM Set server environment variables
echo Adding server environment variables...

REM PORT variables
echo 3009 | vercel env add _PORT_SERVER production
echo 3008 | vercel env add _PORT_CORS_CLIENT production

REM URL variables
echo http://localhost:3008 | vercel env add _URL_CORS_CLIENT production

REM Database variables
echo quanngynx | vercel env add _MONGO_USER production
echo Gf1RjsEoePLLZDa1 | vercel env add _MONGO_PASS production
echo mongodb+srv://quanngynx:Gf1RjsEoePLLZDa1@web-track-naver.lsezsfq.mongodb.net/?retryWrites=true^&w=majority^&appName=web-track-naver | vercel env add _MONGO_URI production

REM Node environment
echo production | vercel env add NODE_ENV production

echo Server environment variables added successfully!

REM Client Environment Variables
echo Setting up client environment variables...
cd ..\clients

REM Set client environment variables
echo Adding client environment variables...

REM Node environment
echo production | vercel env add NODE_ENV production

REM API URL (will be updated after server deployment)
echo Enter your server Vercel URL (e.g., https://your-server-project.vercel.app):
set /p SERVER_VERCEL_URL=
echo %SERVER_VERCEL_URL% | vercel env add BASE_URL_SERVER production

REM CRON secret
echo your-fallback-secret-here | vercel env add CRON_SECRET production

echo Client environment variables added successfully!

echo Environment variables setup completed!
echo Note: Update BASE_URL_SERVER with your actual server Vercel URL after deployment
echo You may need to redeploy for environment variables to take effect
pause

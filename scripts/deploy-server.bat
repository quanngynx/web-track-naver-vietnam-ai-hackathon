@echo off
REM Deploy Server Project to Vercel
echo Deploying Server Project to Vercel...

REM Navigate to server directory
cd server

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

REM Install dependencies
echo Installing dependencies...
pnpm install

REM Build the project
echo Building server project...
pnpm run build

REM Copy compiled files to api directory
echo Copying compiled files...
if not exist "api" mkdir api
xcopy dist\* api\ /E /I /Y

REM Ensure the API handler is in place
echo Ensuring API handler is ready...
if not exist "api\index.js" (
    echo Creating API handler...
    echo const { NestFactory } = require('@nestjs/core'); > api\index.js
    echo const { AppModule } = require('./main'); >> api\index.js
    echo. >> api\index.js
    echo let app; >> api\index.js
    echo. >> api\index.js
    echo module.exports = async function handler(req, res) { >> api\index.js
    echo   if (!app) { >> api\index.js
    echo     try { >> api\index.js
    echo       console.log('Creating NestJS app...'); >> api\index.js
    echo       app = await NestFactory.create(AppModule); >> api\index.js
    echo       await app.init(); >> api\index.js
    echo       console.log('App initialized successfully'); >> api\index.js
    echo     } catch (error) { >> api\index.js
    echo       console.error('Failed to create NestJS app:', error); >> api\index.js
    echo       return res.status(500).json({ error: 'Internal server error', details: error.message }); >> api\index.js
    echo     } >> api\index.js
    echo   } >> api\index.js
    echo   return app.getHttpAdapter().getInstance()(req, res); >> api\index.js
    echo }; >> api\index.js
)

REM Check if API directory exists
if not exist "api\index.ts" (
    echo API directory not found! Creating...
    mkdir api
    echo import { NestFactory } from '@nestjs/core' > api\index.ts
    echo import { AppModule } from '../src/modules/app.module' >> api\index.ts
    echo. >> api\index.ts
    echo let app: any >> api\index.ts
    echo. >> api\index.ts
    echo export default async function handler(req: any, res: any) { >> api\index.ts
    echo   if (!app) { >> api\index.ts
    echo     app = await NestFactory.create(AppModule) >> api\index.ts
    echo     await app.init() >> api\index.ts
    echo   } >> api\index.ts
    echo. >> api\index.ts
    echo   return app.getHttpAdapter().getInstance()(req, res) >> api\index.ts
    echo } >> api\index.ts
)

REM Deploy to Vercel
echo Deploying to Vercel...
vercel --prod

echo Server deployment completed!
echo Check your Vercel dashboard for the deployment URL
pause

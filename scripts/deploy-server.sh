#!/bin/bash

# Deploy Server Project to Vercel
echo "Deploying Server Project to Vercel..."

# Navigate to server directory
cd server

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "Vercel CLI is not installed. Installing..."
    pnpm i -g vercel
fi

# Check if project is linked to Vercel
if [ ! -f ".vercel/project.json" ]; then
    echo "Linking project to Vercel..."
    vercel link
fi

# Install dependencies
echo "Installing dependencies..."
pnpm install

# Build the project
echo "Building server project..."
pnpm run build

# Copy compiled files to api directory
echo "Copying compiled files..."
mkdir -p api
cp -r dist/* api/

# Check if API directory exists
if [ ! -f "api/index.ts" ]; then
    echo "API directory not found! Creating..."
    mkdir -p api
    cat > api/index.ts << 'EOF'
import { NestFactory } from '@nestjs/core'
import { AppModule } from '../src/modules/app.module'

let app: any

export default async function handler(req: any, res: any) {
  if (!app) {
    app = await NestFactory.create(AppModule)
    await app.init()
  }

  return app.getHttpAdapter().getInstance()(req, res)
}
EOF
fi

# Deploy to Vercel
echo "Deploying to Vercel..."
vercel --prod

echo "Server deployment completed!"
echo "Check your Vercel dashboard for the deployment URL"

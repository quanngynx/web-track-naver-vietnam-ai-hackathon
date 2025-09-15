#!/bin/bash

# Deploy Client Project to Vercel
echo "Deploying Client Project to Vercel..."

# Navigate to client directory
cd clients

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

# Build the project
echo "Building client project..."
pnpm run build

# Deploy to Vercel
echo "Deploying to Vercel..."
vercel --prod

echo "Client deployment completed!"
echo "Check your Vercel dashboard for the deployment URL"

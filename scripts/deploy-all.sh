#!/bin/bash

# Deploy Both Projects to Vercel
echo "Deploying Both Projects to Vercel..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "Vercel CLI is not installed. Installing..."
    pnpm i -g vercel
fi

# Deploy Server first
echo "Deploying Server Project..."
bash scripts/deploy-server.sh

# Wait a moment for server deployment
echo "Waiting for server deployment to complete..."
sleep 10

# Deploy Client
echo "Deploying Client Project..."
bash scripts/deploy-client.sh

echo "All deployments completed!"
echo "Check your Vercel dashboard for both deployment URLs"

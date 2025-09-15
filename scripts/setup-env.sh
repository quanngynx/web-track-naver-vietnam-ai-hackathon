#!/bin/bash

# Setup Environment Variables for Both Projects
echo "Setting up environment variables..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "Vercel CLI is not installed. Installing..."
    pnpm i -g vercel
fi

# Server Environment Variables
echo "Setting up server environment variables..."
cd server

# Set server environment variables
echo "Adding server environment variables..."

# PORT variables
vercel env add _PORT_SERVER production <<< "3009"
vercel env add _PORT_CORS_CLIENT production <<< "3008"

# URL variables
vercel env add _URL_CORS_CLIENT production <<< "http://localhost:3008"

# Database variables
vercel env add _MONGO_USER production <<< "quanngynx"
vercel env add _MONGO_PASS production <<< "Gf1RjsEoePLLZDa1"
vercel env add _MONGO_URI production <<< "mongodb+srv://quanngynx:Gf1RjsEoePLLZDa1@web-track-naver.lsezsfq.mongodb.net/?retryWrites=true&w=majority&appName=web-track-naver"

# Node environment
vercel env add NODE_ENV production <<< "production"

echo "Server environment variables added successfully!"

# Client Environment Variables
echo "Setting up client environment variables..."
cd ../clients

# Set client environment variables
echo "Adding client environment variables..."

# Node environment
vercel env add NODE_ENV production <<< "production"

# API URL (will be updated after server deployment)
echo "Enter your server Vercel URL (e.g., https://your-server-project.vercel.app):"
read -r SERVER_VERCEL_URL
vercel env add BASE_URL_SERVER production <<< "$SERVER_VERCEL_URL"

# CRON secret
vercel env add CRON_SECRET production <<< "your-fallback-secret-here"

echo "Client environment variables added successfully!"

echo "Environment variables setup completed!"
echo "Note: Update BASE_URL_SERVER with your actual server Vercel URL after deployment"
echo "You may need to redeploy for environment variables to take effect"

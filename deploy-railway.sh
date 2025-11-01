#!/bin/bash

# 🚀 Quick Deploy to Railway
# This script will deploy your app to Railway in one command

set -e

echo "🚂 Deploying Savings Tracker to Railway..."
echo ""

# Check if Railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "📦 Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

# Check if logged in
if ! railway whoami &> /dev/null; then
    echo "🔐 Please login to Railway..."
    railway login
fi

# Deploy
echo "🚀 Deploying application..."
railway up

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Generate a public URL: railway domain"
echo "2. View your app: railway open"
echo "3. Check logs: railway logs"
echo ""


#!/bin/bash

echo "🚂 LinkedIn AI Reply - Railway Deployment Script"
echo "================================================"
echo ""

# Check if railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found!"
    echo "Install it with: npm i -g @railway/cli"
    echo "Or: brew install railway"
    exit 1
fi

echo "✅ Railway CLI found"
echo ""

# Navigate to server directory
cd "$(dirname "$0")/server" || exit 1

echo "📁 Current directory: $(pwd)"
echo ""

# Step 1: Login
echo "🔐 Step 1: Login to Railway"
echo "This will open your browser for authentication..."
echo ""
railway login || exit 1

echo ""
echo "✅ Logged in successfully!"
echo ""

# Step 2: Check if already linked
if [ ! -f ".railway" ]; then
    echo "🆕 Step 2: Creating new Railway project..."
    railway init || exit 1
else
    echo "✅ Already linked to Railway project"
fi

echo ""

# Step 3: Set environment variables
echo "🔧 Step 3: Setting environment variables..."
echo ""

# Read from .env file
if [ -f ".env" ]; then
    echo "Reading API key from .env file..."
    OPENAI_KEY=$(grep OPENAI_API_KEY .env | cut -d '=' -f2)
    OPENAI_MODEL=$(grep OPENAI_MODEL .env | cut -d '=' -f2)
    
    railway variables set OPENAI_API_KEY="$OPENAI_KEY"
    railway variables set OPENAI_MODEL="$OPENAI_MODEL"
    
    echo "✅ Environment variables set!"
else
    echo "⚠️  Warning: .env file not found"
    echo "You'll need to set environment variables manually:"
    echo "railway variables set OPENAI_API_KEY=your_key_here"
fi

echo ""

# Step 4: Deploy
echo "🚀 Step 4: Deploying to Railway..."
echo "This will take 30-60 seconds..."
echo ""
railway up || exit 1

echo ""
echo "✅ Deployment successful!"
echo ""

# Step 5: Get domain
echo "🌐 Step 5: Getting deployment URL..."
echo ""
railway domain || echo "⚠️  No domain generated yet. Run 'railway domain' to create one."

echo ""
echo "============================================"
echo "🎉 Deployment Complete!"
echo "============================================"
echo ""
echo "Next steps:"
echo "1. Get your Railway URL: railway domain"
echo "2. Update extension/content.js with your Railway URL"
echo "3. Reload the extension in Chrome"
echo ""
echo "View logs: railway logs"
echo "Dashboard: https://railway.app/dashboard"
echo ""



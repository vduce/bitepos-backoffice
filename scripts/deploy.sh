#!/bin/bash

# Deployment script to help sync v0 changes to production

echo "🚀 Restaurant App Deployment Script"
echo "=================================="

echo "📋 Pre-deployment checklist:"
echo "1. ✅ Changes tested in v0 preview"
echo "2. ✅ Downloaded latest code from v0"
echo "3. ✅ Environment variables updated in Vercel"

read -p "Have you completed all steps above? (y/n): " confirm

if [ "$confirm" = "y" ]; then
    echo "🔄 Starting deployment..."
    
    # Add all changes
    git add .
    
    # Commit with timestamp
    timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    git commit -m "Deploy update from v0 - $timestamp"
    
    # Push to main branch
    git push origin main
    
    echo "✅ Code pushed to GitHub"
    echo "🔄 Vercel will auto-deploy in ~2-3 minutes"
    echo "🌐 Check your static URL: [YOUR_VERCEL_URL]"
    
else
    echo "❌ Deployment cancelled. Complete the checklist first."
fi

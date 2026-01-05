#!/bin/bash

echo "🔧 Update Extension Backend URL"
echo "================================"
echo ""

if [ -z "$1" ]; then
    echo "Usage: ./update-extension-url.sh <your-railway-url>"
    echo ""
    echo "Example:"
    echo "  ./update-extension-url.sh https://linkedin-ai-reply-production.up.railway.app"
    echo ""
    exit 1
fi

RAILWAY_URL="$1"

# Remove trailing slash if present
RAILWAY_URL="${RAILWAY_URL%/}"

echo "📝 Updating extension to use: $RAILWAY_URL"
echo ""

# Update content.js
CONTENT_FILE="$(dirname "$0")/extension/content.js"

if [ ! -f "$CONTENT_FILE" ]; then
    echo "❌ Error: extension/content.js not found"
    exit 1
fi

# Backup original file
cp "$CONTENT_FILE" "$CONTENT_FILE.backup"

# Replace localhost URL with Railway URL
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s|const BACKEND_URL = 'http://localhost:8787/draft';|const BACKEND_URL = '${RAILWAY_URL}/draft';|g" "$CONTENT_FILE"
else
    # Linux
    sed -i "s|const BACKEND_URL = 'http://localhost:8787/draft';|const BACKEND_URL = '${RAILWAY_URL}/draft';|g" "$CONTENT_FILE"
fi

echo "✅ Updated content.js"
echo "✅ Backup saved to: content.js.backup"
echo ""
echo "🔄 Next step: Reload the extension in Chrome"
echo "   1. Go to chrome://extensions/"
echo "   2. Click reload icon on LinkedIn AI Reply"
echo ""



#!/bin/bash

echo "🕹️  Testing Local LAN Arcade Setup..."
echo ""

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✅ Node.js installed: $NODE_VERSION"
else
    echo "❌ Node.js not found. Please install Node.js 16+"
    exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo "✅ npm installed: $NPM_VERSION"
else
    echo "❌ npm not found. Please install npm"
    exit 1
fi

# Check if node_modules exists
if [ -d "node_modules" ]; then
    echo "✅ Dependencies installed"
else
    echo "⚠️  Dependencies not installed. Running npm install..."
    npm install
fi

# Check required files
echo ""
echo "Checking required files..."

FILES=(
    "server.js"
    "config.js"
    "package.json"
    "public/index.html"
    "public/css/style.css"
    "public/js/main.js"
    "public/js/games/SpaceInvaders.js"
    "public/js/games/Pong.js"
    "public/js/games/Snake.js"
    "public/js/games/Breakout.js"
    "src/server/GameManager.js"
    "src/server/LeaderboardManager.js"
)

ALL_FOUND=true
for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file MISSING"
        ALL_FOUND=false
    fi
done

echo ""
if [ "$ALL_FOUND" = true ]; then
    echo "🎉 All files present! Ready to start."
    echo ""
    echo "Run one of these commands to start:"
    echo "  npm start          - Start the server"
    echo "  npm run dev        - Start with auto-reload"
    echo "  docker-compose up  - Start with Docker"
    echo ""
    echo "Then visit: http://localhost:3000"
else
    echo "❌ Some files are missing. Please check the installation."
    exit 1
fi

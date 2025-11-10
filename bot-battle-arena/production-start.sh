#!/bin/bash
# production-start.sh - Production startup script for Bot Battle Arena

set -e

echo "Starting Bot Battle Arena in production mode..."

# Create necessary directories
mkdir -p logs
mkdir -p uploads
mkdir -p cache

# Set production environment
export NODE_ENV=production
export PORT=${PORT:-5000}

# Database migrations
echo "Running database migrations..."
node backend/db/migrate.js

# Install production dependencies only
npm ci --only=production

# Start the server with PM2 for production
if [ -x "$(command -v pm2)" ]; then
    echo "Starting with PM2..."
    pm2 start server.js --name "bot-battle-arena" --watch=false
    pm2 logs bot-battle-arena
else
    echo "Starting with Node..."
    node server.js
fi
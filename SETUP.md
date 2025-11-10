# Setup Guide for Local LAN Arcade

## Prerequisites

- Node.js 16 or higher
- Docker (optional, recommended)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation Methods

### Method 1: Docker (Recommended for Events)

This is the easiest way to deploy at events or coffee shops:

```bash
# Clone or download the project
cd local-lan-arcade

# Build and start with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the server
docker-compose down
```

The arcade will be available at `http://localhost:3000`

### Method 2: Node.js (Development)

For development or customization:

```bash
# Install dependencies
npm install

# Start the server
npm start

# Or use nodemon for auto-reload during development
npm run dev
```

## Network Setup for LAN Parties

### Step 1: Find Your Local IP

**macOS/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
# Or use: hostname -I
```

**Windows:**
```bash
ipconfig
# Look for "IPv4 Address" under your active network adapter
```

Your IP will look something like: `192.168.1.100` or `10.0.0.50`

### Step 2: Configure Firewall

**macOS:**
```bash
# Allow incoming connections on port 3000
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --add /usr/local/bin/node
sudo /usr/libexec/ApplicationFirewall/socketfilterfw --unblockapp /usr/local/bin/node
```

**Linux (UFW):**
```bash
sudo ufw allow 3000/tcp
```

**Windows:**
```powershell
# Open Windows Firewall and add an inbound rule for port 3000
# Or use PowerShell:
New-NetFirewallRule -DisplayName "LAN Arcade" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
```

### Step 3: Share with Players

Once the server is running, share your IP with players:

**Example:** `http://192.168.1.100:3000`

Players on the same network can open this URL in their browsers!

## Coffee Shop / Small Business Setup

### Router Configuration

1. Connect your server machine to the coffee shop WiFi
2. Note your local IP address
3. Create a QR code pointing to your arcade URL
4. Print and display the QR code

### Generate QR Code

Use an online QR code generator like:
- https://qr-code-generator.com
- https://www.qr-code-generator.com

Enter your arcade URL: `http://YOUR_IP:3000`

### Display Setup

Create a simple sign:

```
🕹️ FREE ARCADE GAMES! 🕹️

Scan to Play:
[QR CODE HERE]

Or visit:
http://192.168.1.100:3000

• Space Invaders
• Pong
• Snake
• Breakout

No Download Required!
```

## Custom Domain (Optional)

For easier access, you can use mDNS (Bonjour/Avahi):

**macOS:**
```bash
# Players can access via: http://arcade.local:3000
# Set your computer name to "arcade" in System Preferences
```

**Linux:**
```bash
# Install Avahi
sudo apt-get install avahi-daemon

# Configure hostname
sudo hostnamectl set-hostname arcade

# Players can access via: http://arcade.local:3000
```

## Troubleshooting

### Players Can't Connect

1. **Check firewall:** Ensure port 3000 is open
2. **Verify same network:** All devices must be on the same WiFi/LAN
3. **Check IP address:** Make sure you're sharing the correct local IP
4. **Test locally first:** Try accessing from your own browser

### Server Won't Start

```bash
# Check if port 3000 is already in use
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Use a different port
PORT=3001 npm start
```

### Performance Issues

- Close unnecessary applications on the server
- Ensure stable WiFi connection
- Limit number of concurrent games (4-8 is optimal)
- Consider wired Ethernet for the server

### WebSocket Errors

If you see WebSocket connection errors:

1. Check if a proxy or firewall is blocking WebSocket connections
2. Try accessing via IP instead of hostname
3. Ensure the server is running

## Advanced Configuration

### Change Port

Edit `config.js`:
```javascript
server: {
  port: 8080,  // Change to your preferred port
  host: '0.0.0.0'
}
```

### Adjust Game Settings

Edit `config.js`:
```javascript
games: {
  maxPlayersPerGame: 4,  // Max players per game
  lobbyTimeout: 60000,   // Lobby timeout in ms
  gameTimeout: 300000    // Game timeout in ms
}
```

### Enable Persistent Leaderboards

By default, leaderboards are stored in memory. For persistence:

1. Install Redis:
```bash
# macOS
brew install redis
redis-server

# Linux
sudo apt-get install redis-server
sudo systemctl start redis
```

2. Add Redis URL to `.env`:
```
REDIS_URL=redis://localhost:6379
```

3. Modify `LeaderboardManager.js` to use Redis (implementation needed)

## Production Deployment

For public-facing deployment (not just LAN):

1. Use a proper web server (nginx/Apache) as reverse proxy
2. Enable HTTPS with Let's Encrypt
3. Add rate limiting and security measures
4. Use PM2 or similar for process management:

```bash
npm install -g pm2
pm2 start server.js --name "lan-arcade"
pm2 save
pm2 startup
```

## Support

For issues or questions:
- Check the main README.md
- Review server logs: `docker-compose logs` or console output
- Ensure all files are properly deployed

Enjoy your arcade! 🎮

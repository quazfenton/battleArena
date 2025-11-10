# 🕹️ Local LAN Arcade

A self-contained arcade game server for local networks - perfect for parties, coffee shops, and small events!

## Features

- 🎮 **9 Retro Games**: Space Invaders, Pong, Snake, Breakout, Tetris, Asteroids, Pac-Man, Racing, Tank Battle
- 👥 **Real-time Multiplayer**: WebSocket-based multiplayer with live lobbies
- 🏆 **Leaderboards**: Track high scores across all games
- 🎨 **Retro Aesthetic**: Authentic 8-bit style with pixel art
- 🐳 **Containerized**: Easy deployment with Docker
- 📱 **Responsive**: Play on any device with a browser
- 🔌 **No Internet Required**: Fully offline-capable

## Quick Start

### Using Docker (Recommended)

```bash
docker-compose up -d
```

Visit `http://localhost:3000` or `http://<your-lan-ip>:3000`

### Manual Setup

```bash
npm install
npm start
```

## Games

### Classic Games
1. **Space Invaders** - Classic alien shooter (1-4 players)
2. **Pong** - Two-player paddle battle (2 players)
3. **Snake Race** - Competitive snake racing (1-4 players)
4. **Breakout** - Brick-breaking action (1 player)

### Advanced Games (NEW! ⭐)
5. **Tetris** - Block puzzle master (1 player)
6. **Asteroids** - Space shooter with physics (1 player)
7. **Pac-Man** - Classic maze chase (1 player)
8. **Racing** - High-speed lane racing (1 player)
9. **Tank Battle** - Multiplayer combat arena (1-4 players)

## Architecture

- **Backend**: Node.js + Express + Socket.IO
- **Frontend**: Phaser.js 3 + Vanilla JS
- **Real-time**: WebSocket communication for multiplayer
- **Storage**: In-memory leaderboards (persistent with Redis option)

## Configuration

Edit `config.js` to customize:
- Port settings
- Game configurations
- Leaderboard settings
- Player limits

## Network Setup

Share your server IP with players on the same network:
```bash
# Find your IP
ifconfig | grep "inet " | grep -v 127.0.0.1  # macOS/Linux
ipconfig  # Windows
```

Players connect to: `http://YOUR_IP:3000`

## Development

```bash
npm run dev  # Run with nodemon for auto-restart
```

## License

MIT - Have fun! 🎉

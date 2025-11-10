# 🕹️ Quick Start Guide

Get your arcade running in 2 minutes!

## Fastest Way (Docker)

```bash
cd local-lan-arcade
docker-compose up -d
```

✅ Done! Open http://localhost:3000

## Without Docker

```bash
cd local-lan-arcade
npm install
npm start
```

✅ Done! Open http://localhost:3000

## Share with Friends on LAN

### Step 1: Find Your IP

**Mac/Linux:**
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Windows:**
```bash
ipconfig
```

Look for something like: `192.168.1.100`

### Step 2: Share Your IP

Tell your friends to visit:
```
http://YOUR_IP:3000
```

Example: `http://192.168.1.100:3000`

### Step 3: Play!

1. Enter your name
2. Pick a game
3. Wait for others (or start alone)
4. Have fun! 🎮

## Troubleshooting

**Can't connect?**
- Make sure you're on the same WiFi
- Check firewall allows port 3000
- Try http://localhost:3000 first

**Port already in use?**
```bash
PORT=3001 npm start
```

## What's Included

✅ 4 Classic Games:
- 👾 Space Invaders (1-4 players)
- 🏓 Pong (2 players)
- 🐍 Snake Race (1-4 players)
- 🧱 Breakout (1 player)

✅ Features:
- Real-time multiplayer
- Leaderboards
- Retro 8-bit style
- No internet needed
- Mobile friendly

## Next Steps

- Read [SETUP.md](SETUP.md) for detailed setup
- Check [GAMES.md](GAMES.md) for game instructions
- See [CONTRIBUTING.md](CONTRIBUTING.md) to add games

Enjoy your arcade! 🎉

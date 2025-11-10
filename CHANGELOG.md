# Changelog

All notable changes to Local LAN Arcade will be documented in this file.

## [2.0.0] - 2024 - Major Update: Advanced Games

### Added - 5 New Games! 🎮

#### 🔲 Tetris
- Classic block-falling puzzle game
- 7 different tetromino pieces
- Ghost piece preview
- Progressive difficulty levels
- Hard drop and soft drop mechanics
- Rotation system with wall kicks

#### ☄️ Asteroids
- Vector-style space shooter
- Physics-based ship movement
- Asteroid splitting mechanics
- UFO enemies that shoot back
- Screen wrapping
- Multiple lives system

#### 🟡 Pac-Man
- Classic maze navigation
- 4 ghosts with unique AI behaviors
- Power pellets for temporary invincibility
- Chase and scatter modes
- Simplified procedural maze
- Lives system

#### 🏎️ Racing
- Lane-based racing game
- Dynamic traffic spawning
- Progressive difficulty
- Speed management system
- Distance scoring
- Smooth lane transitions

#### 🚜 Tank Battle
- Real-time multiplayer combat (1-4 players)
- Independent tank and turret controls
- Destructible obstacles
- Health system
- Bullet physics
- Remote player synchronization

### Enhanced

#### Game Selection
- Expanded from 4 to 9 games
- Better grid layout for more games
- Updated game cards with new icons
- Enhanced game descriptions

#### Leaderboards
- Added 5 new game leaderboards
- Improved tab navigation
- Support for all 9 games
- Better responsive layout

#### UI/UX
- Responsive game grid for 9 games
- Better mobile support for more cards
- Updated documentation
- Improved game icons

### Technical Improvements
- Updated GameManager to support new game types
- Enhanced LeaderboardManager with new games
- Better game class routing
- Improved code organization

### Documentation
- NEW_GAMES.md - Complete guide for new games
- Updated README.md with game list
- Updated GAMES.md with new controls
- CHANGELOG.md - This file!

---

## [1.0.0] - 2024 - Initial Release

### Added
- Express.js + Socket.IO server
- Real-time multiplayer system
- Lobby management
- Leaderboard system
- 4 classic games:
  - Space Invaders
  - Pong
  - Snake
  - Breakout
- Retro 8-bit UI with neon effects
- Docker containerization
- Comprehensive documentation
- Cross-platform support

### Features
- No internet required (LAN only)
- WebSocket-based real-time sync
- In-memory leaderboards
- Responsive design
- Mobile-friendly controls
- Production-ready deployment

---

## Statistics

**Version 1.0.0:**
- 4 games
- ~1,500 lines of game code
- 33 total files

**Version 2.0.0:**
- 9 games (+125% increase)
- ~4,500 lines of game code (+200%)
- 39 total files

---

## Roadmap

### Planned for v2.1
- Sound effects and background music
- Touch controls for mobile
- Game difficulty settings
- Achievement system

### Future Versions
- More games (Galaga, Frogger, etc.)
- Tournament bracket mode
- Player profiles and avatars
- Custom game skins
- Spectator mode
- Game replays

---

## Migration Guide

### Upgrading from v1.0.0 to v2.0.0

No breaking changes! Just pull the latest code:

```bash
cd local-lan-arcade
git pull origin main
npm install  # Install any new dependencies
npm start    # Or docker-compose up -d
```

Your existing games and leaderboards will continue to work.
New games are automatically available in the menu.

---

## Contributors

Built with ❤️ by the Local LAN Arcade team

## License

MIT License - See LICENSE file for details

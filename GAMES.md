# Game Documentation

## Available Games

### 🚀 Space Invaders
**Players:** 1-4  
**Objective:** Defend Earth by destroying waves of alien invaders

**Controls:**
- Arrow Keys: Move left/right
- Spacebar: Shoot

**Scoring:**
- Each alien destroyed: 10 points
- Win bonus: Based on remaining lives
- Speed increases as aliens are destroyed

**Tips:**
- Take cover behind barriers
- Shoot the aliens in the bottom rows first
- Watch out for alien bullets!

---

### 🏓 Pong
**Players:** 2  
**Objective:** Score 5 points before your opponent

**Controls:**
- Player 1 (Left Paddle): W/S keys
- Player 2 (Right Paddle): Up/Down arrow keys

**Scoring:**
- Each point scored: 1 point
- First to 5 points wins

**Tips:**
- Hit the ball at an angle for unpredictable shots
- Control the ball by hitting it with different parts of the paddle
- Keep your paddle centered when not moving

---

### 🐍 Snake Race
**Players:** 1-4  
**Objective:** Grow your snake by eating food without crashing

**Controls:**
- Arrow Keys: Change direction
- Cannot reverse direction

**Scoring:**
- Each food eaten: 10 points
- Survival bonus: Points per second survived

**Tips:**
- Plan your path ahead
- Don't trap yourself in corners
- The snake speeds up as it grows
- Watch your tail!

---

### 🧱 Breakout
**Players:** 1  
**Objective:** Break all the bricks without losing the ball

**Controls:**
- Arrow Keys or Mouse: Move paddle left/right

**Scoring:**
- Each brick destroyed: 10 points
- Colored rows have different point values
- Combo bonus for consecutive hits

**Tips:**
- Aim for the corners to create gaps
- Use paddle edges for angled shots
- Keep the ball in play above the bricks
- Plan your shots to maximize brick destruction

---

## Multiplayer Features

### Lobbies
- Select a game from the main menu
- Wait for other players to join
- Game starts when minimum players are ready
- Each game has different player requirements

### Real-time Synchronization
All multiplayer games use WebSocket for real-time communication:
- Player movements synced across all clients
- No lag in competitive games
- Automatic reconnection handling

### Leaderboards
- Global leaderboards for each game
- Top 100 scores tracked
- Scores persist during server uptime
- View all-time best players

---

## Technical Details

### Browser Requirements
- Modern browser with WebSocket support
- JavaScript enabled
- Minimum screen resolution: 800x600
- Recommended: Chrome, Firefox, Safari, Edge

### Network Requirements
- Same local network (LAN/WiFi)
- No internet connection required
- Low latency for best experience
- Bandwidth: Minimal (< 1KB/s per player)

### Performance
- Smooth 60 FPS gameplay
- Low CPU usage
- Mobile-friendly controls
- Responsive design for tablets

---

## Future Game Ideas

Want to add more games? Here are some suggestions:
- Tetris Battle
- Pac-Man Chase
- Racing Game
- Tank Wars
- Asteroids
- Platformer Challenge

Check the README for contribution guidelines!

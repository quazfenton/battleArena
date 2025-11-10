# Contributing to Local LAN Arcade

Thank you for your interest in contributing! This project is perfect for adding new games, features, and improvements.

## How to Contribute

### Adding New Games

1. Create a new game file in `public/js/games/YourGame.js`
2. Follow the existing game structure:

```javascript
class YourGame {
  constructor(container, socket, players, playerIndex, playerName) {
    // Game setup
    this.container = container;
    this.socket = socket;
    // ... other properties
    
    const config = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: container,
      scene: new YourGameScene(this)
    };
    
    this.game = new Phaser.Game(config);
  }
  
  destroy() {
    if (this.game) {
      this.game.destroy(true);
    }
  }
}

class YourGameScene extends Phaser.Scene {
  constructor(gameInstance) {
    super({ key: 'YourGame' });
    this.gameInstance = gameInstance;
  }
  
  create() {
    // Initialize game objects
  }
  
  update() {
    // Game loop
  }
  
  handleRemoteInput(data) {
    // Handle multiplayer input
  }
}
```

3. Add your game to the main menu in `public/index.html`
4. Update `GameManager.js` to handle your game type
5. Add game icon and description
6. Test multiplayer functionality

### Improving Existing Games

- Add power-ups and special features
- Improve graphics and animations
- Add sound effects (keep files small!)
- Enhance multiplayer synchronization
- Add game modes (easy, normal, hard)

### Backend Improvements

- Add Redis for persistent leaderboards
- Implement game recording/replay
- Add tournament mode
- Improve matchmaking
- Add admin dashboard

### Frontend Enhancements

- Mobile touch controls
- Gamepad support
- Better animations
- Particle effects
- Sound effects and music

## Development Setup

1. Fork the repository
2. Clone your fork:
```bash
git clone https://github.com/yourusername/local-lan-arcade.git
cd local-lan-arcade
```

3. Install dependencies:
```bash
npm install
```

4. Create a feature branch:
```bash
git checkout -b feature/your-feature-name
```

5. Start development server:
```bash
npm run dev
```

6. Make your changes and test thoroughly

7. Commit with clear messages:
```bash
git commit -m "Add: New racing game with power-ups"
```

8. Push to your fork:
```bash
git push origin feature/your-feature-name
```

9. Create a Pull Request

## Code Style

- Use ES6+ features
- Comment complex logic
- Follow existing naming conventions
- Keep files focused and modular
- Test on multiple browsers

## Testing Checklist

- [ ] Game works in single-player mode
- [ ] Multiplayer synchronization works
- [ ] Leaderboard updates correctly
- [ ] No console errors
- [ ] Works on mobile browsers
- [ ] Performance is smooth (60 FPS)
- [ ] Game over handled properly
- [ ] Disconnection handled gracefully

## Game Design Guidelines

### Performance
- Target 60 FPS
- Minimize network traffic
- Keep asset sizes small
- Use object pooling for bullets/particles

### User Experience
- Clear instructions
- Intuitive controls
- Responsive feedback
- Fair gameplay
- Quick loading times

### Multiplayer
- Sync critical game state
- Handle latency gracefully
- Support reconnection
- Prevent cheating

### Accessibility
- Keyboard-only controls
- Color-blind friendly palettes
- Screen reader compatible UI
- Adjustable difficulty

## Ideas for Contributions

### High Priority
- Add sound effects and background music
- Implement touch controls for mobile
- Add game difficulty settings
- Create admin dashboard

### Medium Priority
- Add more games (Tetris, Pac-Man, etc.)
- Implement chat system
- Add player profiles
- Create tournament mode

### Low Priority
- Add achievements system
- Implement game replay
- Add custom skins/themes
- Create level editor

## Questions?

Feel free to open an issue for:
- Bug reports
- Feature requests
- Design discussions
- Implementation questions

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for making Local LAN Arcade better! 🎮

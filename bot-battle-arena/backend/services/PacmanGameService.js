// backend/services/PacmanGameService.js
const BotExecutionService = require('./BotExecutionService');

class PacmanGameService {
  constructor() {
    this.activeGames = new Map(); // Track active Pacman games
    this.gameTemplates = new Map(); // Store game templates/mazes
    
    this.initGameTemplates();
  }

  // Initialize default Pacman game templates
  initGameTemplates() {
    // Classic Pacman maze
    const classicMaze = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
      [1, 3, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 0, 1, 3, 1],
      [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1],
      [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1],
      [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      [1, 2, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 2, 1],
      [1, 3, 2, 2, 1, 1, 2, 2, 2, 0, 2, 2, 2, 1, 1, 2, 2, 2, 0, 2, 2, 2, 1, 1, 2, 2, 3, 1],
      [1, 1, 1, 2, 1, 1, 2, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 2, 1, 1, 2, 1, 1, 1],
      [1, 1, 1, 2, 1, 1, 2, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 2, 1, 1, 2, 1, 1, 1],
      [1, 2, 2, 2, 2, 2, 2, 1, 1, 0, 2, 2, 0, 2, 2, 0, 2, 2, 0, 1, 1, 2, 2, 2, 2, 2, 2, 1],
      [1, 2, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 2, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];
    
    this.gameTemplates.set('classic', {
      id: 'classic',
      name: 'Classic Pac-Man',
      maze: classicMaze,
      description: 'The original Pac-Man maze layout',
      dots: this.countDots(classicMaze),
      powerPellets: 4,
      ghostCount: 4,
      duration: 600 // 10 minutes
    });
    
    // Tournament Pacman maze
    const tournamentMaze = [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
      [1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 0, 1, 2, 1],
      [1, 2, 1, 0, 0, 1, 2, 1, 0, 0, 0, 1, 2, 1, 1, 2, 1, 0, 0, 0, 1, 2, 1, 0, 0, 1, 2, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1],
      [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1],
      [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      [1, 2, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 2, 1],
      [1, 2, 2, 2, 1, 1, 2, 2, 2, 0, 2, 2, 2, 1, 1, 2, 2, 2, 0, 2, 2, 2, 1, 1, 2, 2, 2, 1],
      [1, 1, 1, 2, 1, 1, 2, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 2, 1, 1, 2, 1, 1, 1],
      [0, 0, 1, 2, 1, 1, 2, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 2, 1, 1, 2, 1, 0, 0],
      [1, 2, 2, 2, 2, 2, 2, 1, 1, 0, 2, 2, 0, 2, 2, 0, 2, 2, 0, 1, 1, 2, 2, 2, 2, 2, 2, 1],
      [1, 2, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 2, 1],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];
    
    this.gameTemplates.set('tournament', {
      id: 'tournament',
      name: 'Tournament Pac-Man',
      maze: tournamentMaze,
      description: 'Larger maze for tournament play',
      dots: this.countDots(tournamentMaze),
      powerPellets: 4,
      ghostCount: 6,
      duration: 720 // 12 minutes
    });
  }

  // Count dots in a maze
  countDots(maze) {
    let count = 0;
    for (let y = 0; y < maze.length; y++) {
      for (let x = 0; x < maze[0].length; x++) {
        if (maze[y][x] === 2) { // Dot
          count++;
        }
      }
    }
    return count;
  }

  // Create a new Pacman game session
  createGame(playerId, options = {}) {
    const templateId = options.templateId || 'classic';
    const template = this.gameTemplates.get(templateId);
    
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }
    
    const gameId = this.generateGameId();
    
    // Create initial game state
    const gameState = {
      maze: this.cloneMaze(template.maze),
      pacman: {
        x: 14, // Default starting position
        y: 23,
        direction: 'left',
        speed: 1,
        lives: 3,
        score: 0,
        powerMode: false,
        powerModeTimer: 0
      },
      ghosts: this.initializeGhosts(template.ghostCount, template.maze),
      dots: template.dots,
      remainingDots: template.dots,
      powerPellets: template.powerPellets,
      timeLeft: template.duration,
      status: 'active',
      level: 1,
      template: template
    };
    
    const game = {
      id: gameId,
      type: 'pacman',
      gameState,
      playerId, // Single player for now
      startTime: new Date(),
      options
    };
    
    this.activeGames.set(gameId, game);
    return game;
  }

  // Initialize ghosts in the maze
  initializeGhosts(count, maze) {
    const ghosts = [];
    
    // Default ghost starting positions (in ghost house area)
    const defaultPositions = [
      { x: 13, y: 11, color: 'red', name: 'Blinky' },
      { x: 14, y: 14, color: 'pink', name: 'Pinky' },
      { x: 12, y: 14, color: 'cyan', name: 'Inky' },
      { x: 14, y: 15, color: 'orange', name: 'Clyde' },
      { x: 11, y: 13, color: 'purple', name: 'Sue' },
      { x: 15, y: 12, color: 'green', name: 'Cylde' }
    ];
    
    for (let i = 0; i < Math.min(count, defaultPositions.length); i++) {
      ghosts.push({
        ...defaultPositions[i],
        direction: ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)],
        state: 'scatter', // scatter, chase, frightened
        frightenedTimer: 0,
        speed: 0.75
      });
    }
    
    return ghosts;
  }

  // Move Pacman
  movePacman(gameId, direction) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    if (game.gameState.status !== 'active') {
      return { success: false, error: 'Game is not active' };
    }
    
    const pacman = game.gameState.pacman;
    let newX = pacman.x;
    let newY = pacman.y;
    
    // Calculate new position based on direction
    switch(direction) {
      case 'up': newY--; break;
      case 'down': newY++; break;
      case 'left': newX--; break;
      case 'right': newX++; break;
      default: return { success: false, error: 'Invalid direction' };
    }
    
    // Handle tunnel (wrap around)
    if (newX < 0) newX = game.gameState.template.maze[0].length - 2;
    if (newX >= game.gameState.template.maze[0].length - 1) newX = 1;
    
    // Check if new position is valid (not a wall)
    if (game.gameState.maze[newY] && game.gameState.maze[newY][newX] !== 1) { // Not a wall
      pacman.x = newX;
      pacman.y = newY;
      pacman.direction = direction;
      
      // Check for dot or power pellet collection
      this.checkDotCollection(game);
      
      // Check for ghost collisions
      this.checkGhostCollisions(game);
      
      // Update game state
      if (game.gameState.remainingDots <= 0) {
        this.completeLevel(game);
      }
      
      return { 
        success: true, 
        position: { x: newX, y: newY },
        score: game.gameState.pacman.score,
        remainingDots: game.gameState.remainingDots
      };
    }
    
    return { success: false, error: 'Cannot move into wall' };
  }

  // Check if Pacman collected a dot or power pellet
  checkDotCollection(game) {
    const { pacman, maze } = game.gameState;
    const cell = maze[pacman.y][pacman.x];
    
    if (cell === 2) { // Dot
      maze[pacman.y][pacman.x] = 0; // Remove dot
      game.gameState.remainingDots--;
      game.gameState.pacman.score += 10;
      return true;
    } else if (cell === 3) { // Power pellet
      maze[pacman.y][pacman.x] = 0; // Remove power pellet
      game.gameState.powerPellets--;
      game.gameState.pacman.score += 50;
      game.gameState.pacman.powerMode = true;
      game.gameState.pacman.powerModeTimer = 10; // 10 seconds
      
      // Make ghosts frightened
      for (const ghost of game.gameState.ghosts) {
        ghost.state = 'frightened';
        ghost.frightenedTimer = 10; // 10 seconds
      }
      
      return true;
    }
    
    return false;
  }

  // Check for ghost collisions
  checkGhostCollisions(game) {
    const { pacman, ghosts } = game.gameState;
    
    for (const ghost of ghosts) {
      if (pacman.x === ghost.x && pacman.y === ghost.y) {
        if (pacman.powerMode || ghost.state === 'frightened') {
          // Pacman eats ghost
          ghost.x = 13; // Reset to starting position
          ghost.y = 11;
          ghost.state = 'scatter';
          ghost.frightenedTimer = 0;
          
          game.gameState.pacman.score += 200; // Points for eating ghost
        } else {
          // Ghost catches Pacman
          game.gameState.pacman.lives--;
          
          if (game.gameState.pacman.lives <= 0) {
            game.gameState.status = 'game_over';
          } else {
            // Reset positions
            pacman.x = 14;
            pacman.y = 23;
            this.resetGhosts(game);
          }
        }
      }
    }
  }

  // Reset ghosts to starting positions
  resetGhosts(game) {
    const template = game.gameState.template;
    const defaultPositions = [
      { x: 13, y: 11, color: 'red', name: 'Blinky' },
      { x: 14, y: 14, color: 'pink', name: 'Pinky' },
      { x: 12, y: 14, color: 'cyan', name: 'Inky' },
      { x: 14, y: 15, color: 'orange', name: 'Clyde' },
      { x: 11, y: 13, color: 'purple', name: 'Sue' },
      { x: 15, y: 12, color: 'green', name: 'Cylde' }
    ];
    
    for (let i = 0; i < game.gameState.ghosts.length; i++) {
      if (i < defaultPositions.length) {
        game.gameState.ghosts[i].x = defaultPositions[i].x;
        game.gameState.ghosts[i].y = defaultPositions[i].y;
        game.gameState.ghosts[i].state = 'scatter';
        game.gameState.ghosts[i].frightenedTimer = 0;
      }
    }
  }

  // Complete the current level
  completeLevel(game) {
    game.gameState.status = 'level_complete';
    game.gameState.pacman.score += 1000; // Bonus for completing level
    
    // Move to next level
    game.gameState.level++;
    game.gameState.remainingDots = game.gameState.dots;
    
    // Reset maze
    game.gameState.maze = this.cloneMaze(game.gameState.template.maze);
    
    // Reset positions
    game.gameState.pacman.x = 14;
    game.gameState.pacman.y = 23;
    this.resetGhosts(game);
    
    // Reactivate game for next level
    game.gameState.status = 'active';
  }

  // Update game state (ghost AI, timers, etc.)
  updateGameState(gameId) {
    const game = this.activeGames.get(gameId);
    if (!game || !['active', 'level_complete'].includes(game.gameState.status)) return;
    
    // Update power mode timer
    if (game.gameState.pacman.powerMode) {
      game.gameState.pacman.powerModeTimer--;
      if (game.gameState.pacman.powerModeTimer <= 0) {
        game.gameState.pacman.powerMode = false;
        // Reset ghosts to normal state
        for (const ghost of game.gameState.ghosts) {
          if (ghost.state === 'frightened') {
            ghost.state = 'scatter';
          }
        }
      }
    }
    
    // Update frightened timers for ghosts
    for (const ghost of game.gameState.ghosts) {
      if (ghost.frightenedTimer > 0) {
        ghost.frightenedTimer--;
        if (ghost.frightenedTimer <= 0) {
          ghost.state = 'scatter';
        }
      }
    }
    
    // Move ghosts with simple AI
    this.moveGhosts(game);
    
    // Update timers
    game.gameState.timeLeft--;
    
    // Check game over conditions
    if (game.gameState.timeLeft <= 0 || game.gameState.pacman.lives <= 0) {
      game.gameState.status = 'game_over';
    }
  }

  // Move ghosts with simple AI
  moveGhosts(game) {
    for (const ghost of game.gameState.ghosts) {
      // Simple ghost movement logic
      // This is a simplified version - real Pacman has more complex AI patterns
      
      // Possible directions (not into walls and not opposite of current direction)
      const possibleDirections = [];
      const directions = [
        { name: 'up', dx: 0, dy: -1 },
        { name: 'down', dx: 0, dy: 1 },
        { name: 'left', dx: -1, dy: 0 },
        { name: 'right', dx: 1, dy: 0 }
      ];
      
      for (const dir of directions) {
        // Skip opposite direction unless frightened
        if (ghost.state !== 'frightened') {
          if ((dir.name === 'up' && ghost.direction === 'down') ||
              (dir.name === 'down' && ghost.direction === 'up') ||
              (dir.name === 'left' && ghost.direction === 'right') ||
              (dir.name === 'right' && ghost.direction === 'left')) {
            continue;
          }
        }
        
        const newX = ghost.x + dir.dx;
        const newY = ghost.y + dir.dy;
        
        // Check if move is valid (not a wall)
        if (newY >= 0 && newY < game.gameState.maze.length && 
            newX >= 0 && newX < game.gameState.maze[0].length && 
            game.gameState.maze[newY][newX] !== 1) {
          possibleDirections.push(dir);
        }
      }
      
      if (possibleDirections.length > 0) {
        // Choose a random direction if not in frightened state
        // Otherwise move randomly when frightened
        const chosenDir = ghost.state === 'frightened' 
          ? possibleDirections[Math.floor(Math.random() * possibleDirections.length)]
          : possibleDirections[0]; // Simplified movement
      
        ghost.x += chosenDir.dx;
        ghost.y += chosenDir.dy;
        ghost.direction = chosenDir.name;
      }
    }
  }

  // Execute bot actions for Pacman game
  executeBotActions(gameId, actions) {
    const game = this.activeGames.get(gameId);
    if (!game) return { success: false, error: 'Game not found' };
    
    const results = [];
    
    for (const action of actions) {
      if (action.type === 'move') {
        const result = this.movePacman(gameId, action.direction);
        results.push(result);
      }
    }
    
    return { success: true, results };
  }

  // Get active game
  getGame(gameId) {
    return this.activeGames.get(gameId);
  }

  // Get game templates
  getGameTemplates() {
    return Array.from(this.gameTemplates.values());
  }

  // Clone a maze to avoid reference issues
  cloneMaze(maze) {
    return maze.map(row => [...row]);
  }

  // Generate a unique game ID
  generateGameId() {
    return `pacman_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = new PacmanGameService();